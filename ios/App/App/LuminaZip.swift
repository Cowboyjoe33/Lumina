import Foundation
import Compression

enum LuminaZip {
    static let maxUncompressedBytes = 20 * 1024 * 1024

    static func extract(_ data: Data, to destination: URL) throws {
        let entries = try centralDirectory(data)
        let fm = FileManager.default
        try fm.createDirectory(at: destination, withIntermediateDirectories: true)
        var total = 0
        for entry in entries {
            if entry.name.hasSuffix("/") { continue }
            if entry.name.contains("..") || entry.name.hasPrefix("/") {
                throw LuminaUpdateError.badBundle
            }
            let payload = try inflate(data, entry: entry)
            total += payload.count
            if total > maxUncompressedBytes { throw LuminaUpdateError.badBundle }
            let out = destination.appendingPathComponent(entry.name)
            let parent = out.deletingLastPathComponent()
            try fm.createDirectory(at: parent, withIntermediateDirectories: true)
            try payload.write(to: out, options: .atomic)
        }
        let index = destination.appendingPathComponent("index.html")
        if !fm.fileExists(atPath: index.path) { throw LuminaUpdateError.badBundle }
    }

    private struct Entry {
        let name: String
        let method: UInt16
        let compressedSize: Int
        let uncompressedSize: Int
        let localOffset: Int
        let crc: UInt32
    }

    private static func centralDirectory(_ data: Data) throws -> [Entry] {
        guard data.count >= 22 else { throw LuminaUpdateError.badBundle }
        var eocd = -1
        let start = max(0, data.count - 22 - 65535)
        var i = data.count - 22
        while i >= start {
            if data.u32(i) == 0x06054b50 {
                eocd = i
                break
            }
            i -= 1
        }
        guard eocd >= 0 else { throw LuminaUpdateError.badBundle }
        let count = Int(data.u16(eocd + 10))
        var offset = Int(data.u32(eocd + 16))
        var entries: [Entry] = []
        for _ in 0..<count {
            guard offset + 46 <= data.count, data.u32(offset) == 0x02014b50 else {
                throw LuminaUpdateError.badBundle
            }
            let method = data.u16(offset + 10)
            let crc = data.u32(offset + 16)
            let compressed = Int(data.u32(offset + 20))
            let uncompressed = Int(data.u32(offset + 24))
            let nameLen = Int(data.u16(offset + 28))
            let extraLen = Int(data.u16(offset + 30))
            let commentLen = Int(data.u16(offset + 32))
            let localOffset = Int(data.u32(offset + 42))
            let nameStart = offset + 46
            guard nameStart + nameLen <= data.count else { throw LuminaUpdateError.badBundle }
            let name = String(data: data.subdata(in: nameStart..<(nameStart + nameLen)), encoding: .utf8) ?? ""
            entries.append(Entry(
                name: name,
                method: method,
                compressedSize: compressed,
                uncompressedSize: uncompressed,
                localOffset: localOffset,
                crc: crc
            ))
            offset = nameStart + nameLen + extraLen + commentLen
        }
        return entries
    }

    private static func inflate(_ data: Data, entry: Entry) throws -> Data {
        let local = entry.localOffset
        guard local + 30 <= data.count, data.u32(local) == 0x04034b50 else {
            throw LuminaUpdateError.badBundle
        }
        let nameLen = Int(data.u16(local + 26))
        let extraLen = Int(data.u16(local + 28))
        let start = local + 30 + nameLen + extraLen
        let end = start + entry.compressedSize
        guard end <= data.count else { throw LuminaUpdateError.badBundle }
        let payload = data.subdata(in: start..<end)
        let raw: Data
        if entry.method == 0 {
            raw = payload
        } else if entry.method == 8 {
            raw = try inflateRaw(payload, expected: entry.uncompressedSize)
        } else {
            throw LuminaUpdateError.badBundle
        }
        if raw.count != entry.uncompressedSize { throw LuminaUpdateError.badBundle }
        return raw
    }

    private static func inflateRaw(_ data: Data, expected: Int) throws -> Data {
        if expected == 0 { return Data() }
        var output = Data(count: expected)
        let decoded: Int = output.withUnsafeMutableBytes { destPtr in
            data.withUnsafeBytes { srcPtr in
                guard let dest = destPtr.bindMemory(to: UInt8.self).baseAddress,
                      let src = srcPtr.bindMemory(to: UInt8.self).baseAddress else { return 0 }
                return compression_decode_buffer(dest, expected, src, data.count, nil, COMPRESSION_ZLIB)
            }
        }
        guard decoded == expected else { throw LuminaUpdateError.badBundle }
        return output
    }
}

private extension Data {
    func u16(_ offset: Int) -> UInt16 {
        UInt16(self[offset]) | (UInt16(self[offset + 1]) << 8)
    }

    func u32(_ offset: Int) -> UInt32 {
        UInt32(self[offset])
            | (UInt32(self[offset + 1]) << 8)
            | (UInt32(self[offset + 2]) << 16)
            | (UInt32(self[offset + 3]) << 24)
    }
}
