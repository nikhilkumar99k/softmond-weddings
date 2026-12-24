import Vision
import CoreImage
import AppKit
// cut.swift in.png out.png : foreground (people) on transparent, full frame kept
let a = CommandLine.arguments
let ci = CIImage(contentsOf: URL(fileURLWithPath: a[1]))!
let h = VNImageRequestHandler(ciImage: ci)
let rq = VNGenerateForegroundInstanceMaskRequest()
let pr = VNDetectHumanRectanglesRequest(); pr.upperBodyOnly = false
try h.perform([rq, pr])
guard let r = rq.results?.first else { print("none"); exit(1) }
print(a[1], "instances", r.allInstances.count, "people", pr.results?.map{ $0.boundingBox } ?? [])
// keep only the instances that overlap a person
let lab = r.instanceMask; CVPixelBufferLockBaseAddress(lab, .readOnly)
let w = CVPixelBufferGetWidth(lab), hh = CVPixelBufferGetHeight(lab), bpr = CVPixelBufferGetBytesPerRow(lab)
let p = CVPixelBufferGetBaseAddress(lab)!.assumingMemoryBound(to: UInt8.self)
var cnt = [Int: Int](), all = [Int: Int]()
let boxes = pr.results?.map{ $0.boundingBox } ?? []
for y in 0..<hh { for x in 0..<w { let v = Int(p[y*bpr+x]); if v == 0 { continue }; all[v, default: 0] += 1
  let q = CGPoint(x: Double(x)/Double(w), y: 1-Double(y)/Double(hh)); if boxes.contains(where: { $0.contains(q) }) { cnt[v, default: 0] += 1 } } }
CVPixelBufferUnlockBaseAddress(lab, .readOnly)
var keep = IndexSet(); for (k, n) in all { if boxes.isEmpty || Double(cnt[k] ?? 0)/Double(n) > 0.35 { keep.insert(k) } }
print("sizes", all, "inside", cnt, "keep", Array(keep))
let buf = try r.generateScaledMaskForImage(forInstances: keep.isEmpty ? r.allInstances : keep, from: h)
let mask = CIImage(cvPixelBuffer: buf)
let out = ci.applyingFilter("CIBlendWithMask", parameters: ["inputBackgroundImage": CIImage.empty(), "inputMaskImage": mask])
let ctx = CIContext()
try ctx.writePNGRepresentation(of: out.cropped(to: ci.extent), to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
