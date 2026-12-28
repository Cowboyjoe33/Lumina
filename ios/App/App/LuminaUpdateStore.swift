import Foundation
import Capacitor
import CryptoKit

enum LuminaUpdateError: Error {
    case badUrl
    case badBundle
    case download
    case hash
}

enum LuminaUpdateStore {
    static let allowedPrefix = "https://cowboyjoe33.github.io/Lumina/"
    static let defaults = UserDefaults.standard
    static let bootPendingKey = "lumina.bootPending"
    static let awaitingBootKey = "lumina.awaitingBoot"
    static let previousPathKey = "lumina.previousPath"
    static let pendingPathKey = "lumina.pendingPath"
    static let pendingVersionKey = "lumina.pendingVersion"
    static let currentVersionKey = "lumina.currentVersion"
    static let rejectedVersionKey = "lumina.rejectedVersion"
    static let watchdogSeconds: TimeInterval = 20

    static func snapshotsRoot() -> URL {
        let lib = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0]
        return lib.appendingPathComponent("NoCloud/ionic_built_snapshots", isDirectory: true)
    }

    static func builtinWebVersion() -> String {
        if let url = Bundle.main.url(forResource: "live-version", withExtension: "json", subdirectory: "public"),
           let data = try? Data(contentsOf: url),
           let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
           let version = json["webVersion"] as? String {
            return version
        }
        return "1.1.0"
    }

    static func currentWebVersion() -> String {
        if let persisted = KeyValueStore.standard["serverBasePath", as: String.self], !persisted.isEmpty {
            let versionFile = URL(fileURLWithPath: persisted).appendingPathComponent("live-version.json")
            if let data = try? Data(contentsOf: versionFile),
               let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
               let version = json["webVersion"] as? String {
                return version
            }
        }
        return defaults.string(forKey: currentVersionKey) ?? builtinWebVersion()
    }

    static func prepareLaunch() {
        if defaults.bool(forKey: bootPendingKey) {
            rollback(rejected: defaults.string(forKey: pendingVersionKey))
        } else if defaults.bool(forKey: awaitingBootKey) {
            defaults.set(true, forKey: bootPendingKey)
        }
        if let persisted = KeyValueStore.standard["serverBasePath", as: String.self], !persisted.isEmpty {
            let index = URL(fileURLWithPath: persisted).appendingPathComponent("index.html")
            if !FileManager.default.fileExists(atPath: index.path) {
                rollback(rejected: defaults.string(forKey: currentVersionKey))
            }
        }
    }

    static func rollback(rejected: String?) {
        let previous = defaults.string(forKey: previousPathKey) ?? ""
        if previous.isEmpty {
            KeyValueStore.standard["serverBasePath"] = nil as String?
        } else {
            KeyValueStore.standard["serverBasePath"] = previous
        }
        if let rejected, !rejected.isEmpty {
            defaults.set(rejected, forKey: rejectedVersionKey)
        }
        defaults.set(false, forKey: bootPendingKey)
        defaults.set(false, forKey: awaitingBootKey)
        defaults.removeObject(forKey: pendingPathKey)
        defaults.removeObject(forKey: pendingVersionKey)
        defaults.set(previous.isEmpty ? builtinWebVersion() : (defaults.string(forKey: currentVersionKey) ?? builtinWebVersion()), forKey: currentVersionKey)
    }

    static func notifyReady() {
        defaults.set(false, forKey: bootPendingKey)
        defaults.set(false, forKey: awaitingBootKey)
        if let pending = defaults.string(forKey: pendingVersionKey), !pending.isEmpty {
            defaults.set(pending, forKey: currentVersionKey)
        } else {
            defaults.set(currentWebVersion(), forKey: currentVersionKey)
        }
        defaults.removeObject(forKey: pendingPathKey)
        defaults.removeObject(forKey: pendingVersionKey)
    }

    static func persistPending() throws {
        guard let path = defaults.string(forKey: pendingPathKey), !path.isEmpty else {
            throw LuminaUpdateError.badBundle
        }
        if defaults.bool(forKey: awaitingBootKey) || defaults.bool(forKey: bootPendingKey) { return }
        let current = KeyValueStore.standard["serverBasePath", as: String.self] ?? ""
        defaults.set(current, forKey: previousPathKey)
        defaults.set(true, forKey: awaitingBootKey)
        KeyValueStore.standard["serverBasePath"] = path
    }

    static func markBooting() {
        defaults.set(true, forKey: bootPendingKey)
        defaults.set(true, forKey: awaitingBootKey)
    }

    static func downloadBundle(urlString: String, sha256: String, version: String) async throws -> String {
        guard urlString.hasPrefix(allowedPrefix), !urlString.contains(".."),
              let url = URL(string: urlString) else {
            throw LuminaUpdateError.badUrl
        }
        var request = URLRequest(url: url, timeoutInterval: 30)
        request.cachePolicy = .reloadIgnoringLocalCacheData
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            throw LuminaUpdateError.download
        }
        if data.count > 15 * 1024 * 1024 { throw LuminaUpdateError.badBundle }
        let digest = SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
        if digest != sha256.lowercased() { throw LuminaUpdateError.hash }

        let folder = "lumina-" + version.replacingOccurrences(of: "/", with: "-")
        let dest = snapshotsRoot().appendingPathComponent(folder, isDirectory: true)
        let fm = FileManager.default
        if fm.fileExists(atPath: dest.path) { try fm.removeItem(at: dest) }
        try LuminaZip.extract(data, to: dest)
        defaults.set(dest.path, forKey: pendingPathKey)
        defaults.set(version, forKey: pendingVersionKey)
        return dest.path
    }
}
