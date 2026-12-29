import XCTest
final class Dito: XCTestCase {
    func testDito() {
        continueAfterFailure = true
        let app = XCUIApplication(bundleIdentifier: "it.lucafausu.cafausica")
        let gesti: [(String, CGFloat, Double)] = [("veloce", 0.45, 0.02), ("premuto 0.25", 0.45, 0.25), ("premuto 0.8", 0.45, 0.8), ("ambra premuto 0.25", 0.45, 0.25)]
        func stato() -> String { let e = app.staticTexts.matching(NSPredicate(format: "label CONTAINS 'SL='")).firstMatch; return e.waitForExistence(timeout: 12) ? e.label : "senza stato" }
        for v in 0..<6 { for g in gesti {
            app.terminate(); app.launch(); sleep(4)
            let a = stato()
            let y = g.1, indietro = g.0.hasPrefix("ambra")
            let da = app.coordinate(withNormalizedOffset: CGVector(dx: indietro ? 0.28 : 0.72, dy: y)), al = app.coordinate(withNormalizedOffset: CGVector(dx: indietro ? 0.78 : 0.22, dy: y))
            da.press(forDuration: g.2, thenDragTo: al)
            usleep(1_500_000)
            print("ESITO v\(v) \(g.0) | prima \(a) | dopo \(stato())")
            if v == 1 { let s = XCTAttachment(screenshot: app.screenshot()); s.name = "v\(v)_\(g.0)"; s.lifetime = .keepAlways; add(s) }
        } }
    }
}
