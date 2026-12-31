import Foundation
import UIKit
import Capacitor

@objc(LuminaUpdatesPlugin)
public class LuminaUpdatesPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "LuminaUpdatesPlugin"
    public let jsName = "LuminaUpdates"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getInfo", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "downloadBundle", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "persistPending", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "applyPending", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "notifyReady", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openUrl", returnType: CAPPluginReturnPromise)
    ]

    public override func load() {
        DispatchQueue.main.asyncAfter(deadline: .now() + LuminaUpdateStore.watchdogSeconds) { [weak self] in
            self?.watchdog()
        }
    }

    private func watchdog() {
        guard LuminaUpdateStore.defaults.bool(forKey: LuminaUpdateStore.bootPendingKey) else { return }
        LuminaUpdateStore.rollback(rejected: LuminaUpdateStore.defaults.string(forKey: LuminaUpdateStore.pendingVersionKey))
        if let vc = bridge?.viewController as? CAPBridgeViewController {
            let builtin = Bundle.main.resourceURL?.appendingPathComponent("public").path ?? ""
            let restore = KeyValueStore.standard["serverBasePath", as: String.self] ?? builtin
            if !restore.isEmpty {
                vc.setServerBasePath(path: restore)
            }
        }
    }

    @objc func getInfo(_ call: CAPPluginCall) {
        let version = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.1.0"
        let build = Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? "2"
        var payload: [String: Any] = [
            "platform": "ios",
            "nativeVersion": version,
            "nativeBuild": build,
            "webVersion": LuminaUpdateStore.currentWebVersion(),
            "rejectedVersion": LuminaUpdateStore.defaults.string(forKey: LuminaUpdateStore.rejectedVersionKey) ?? ""
        ]
        #if DEBUG
        payload["debug"] = true
        #else
        payload["debug"] = false
        #endif
        call.resolve(payload)
    }

    @objc func downloadBundle(_ call: CAPPluginCall) {
        let url = call.getString("url") ?? ""
        let sha = call.getString("sha256") ?? ""
        let version = call.getString("version") ?? ""
        Task {
            do {
                let path = try await LuminaUpdateStore.downloadBundle(urlString: url, sha256: sha, version: version)
                call.resolve(["path": path, "version": version])
            } catch {
                call.reject("Could not download the live update")
            }
        }
    }

    @objc func persistPending(_ call: CAPPluginCall) {
        do {
            try LuminaUpdateStore.persistPending()
            call.resolve()
        } catch {
            call.reject("No live update is ready")
        }
    }

    @objc func applyPending(_ call: CAPPluginCall) {
        do {
            try LuminaUpdateStore.persistPending()
            LuminaUpdateStore.markBooting()
            guard let path = LuminaUpdateStore.defaults.string(forKey: LuminaUpdateStore.pendingPathKey),
                  let vc = bridge?.viewController as? CAPBridgeViewController else {
                call.reject("No live update is ready")
                return
            }
            DispatchQueue.main.async {
                vc.setServerBasePath(path: path)
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + LuminaUpdateStore.watchdogSeconds) { [weak self] in
                self?.watchdog()
            }
            call.resolve()
        } catch {
            call.reject("No live update is ready")
        }
    }

    @objc func notifyReady(_ call: CAPPluginCall) {
        LuminaUpdateStore.notifyReady()
        call.resolve()
    }

    @objc func openUrl(_ call: CAPPluginCall) {
        let raw = call.getString("url") ?? ""
        guard raw == "https://apps.apple.com/us/app/id6848709779", let url = URL(string: raw) else {
            call.reject("That link is not allowed")
            return
        }
        DispatchQueue.main.async {
            UIApplication.shared.open(url, options: [:], completionHandler: nil)
        }
        call.resolve()
    }
}
