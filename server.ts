import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { exec, execSync } from "child_process";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Ensure directories exist
  const uploadDir = path.join(__dirname, "uploads");
  const signedDir = path.join(__dirname, "signed_apps");
  
  [uploadDir, signedDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });

  // Multer configuration for file uploads
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + "_" + file.originalname);
    }
  });
  const upload = multer({ 
    storage,
    limits: { fileSize: 500 * 1024 * 1024 } // 500MB limit
  });

  // API Route for signing - NTXA APEX SIGNER ENGINE - ULTIMATE FIX
  app.post("/api/sign", upload.fields([
    { name: "ipa_file", maxCount: 1 },
    { name: "p12_file", maxCount: 1 },
    { name: "prov_file", maxCount: 1 }
  ]), async (req, res) => {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    
    if (!files?.ipa_file?.[0] || !files?.p12_file?.[0] || !files?.prov_file?.[0]) {
      return res.status(400).json({ error: "يرجى رفع جميع الملفات المطلوبة (IPA, P12, MobileProvision)" });
    }

    const password = req.body.password || "AppleP12.com";
    const inputIpa = files.ipa_file[0].path;
    const p12_path = files.p12_file[0].path;
    const prov_path = files.prov_file[0].path;
    
    const outputFilename = `${Date.now()}_NTXA_Fixed_Signed.ipa`;
    const outputIpa = path.join(signedDir, outputFilename);
    const zsign_path = path.join(__dirname, "zsign"); 

    // Ensure zsign is compiled
    if (!fs.existsSync(zsign_path)) {
      console.log("zsign binary not found. Compiling engine...");
      try {
        execSync(`git clone https://github.com/zhlynn/zsign.git && cd zsign && g++ *.cpp -lcrypto -O3 -o zsign && cp zsign .. && cd .. && chmod +x zsign`);
      } catch (err) {
        console.error("Compilation failed:", err);
      }
    }

    try {
      // 1. EXTRACT BUNDLE ID (The real one from the certificate)
      console.log("Step 1: Extracting Certificate Identity...");
      
      // More robust extraction logic
      // We look for application-identifier, get the next line, extract the string content, and strip the Team ID prefix
      const getBidCmd = `grep -aA1 "application-identifier" "${prov_path}" | grep "<string>" | sed -e 's/.*<string>//' -e 's/<\/string>.*//' -e 's/^[A-Z0-9]*\.//' | tr -d '[:space:]'`;
      
      let targetBundleId = "";
      try {
        targetBundleId = execSync(getBidCmd).toString().trim();
      } catch (e) {
        console.error("Failed to extract Bundle ID via grep/sed, trying fallback...");
      }

      // Fallback: if targetBundleId is empty, try a simpler grep
      if (!targetBundleId) {
        const fallbackCmd = `grep -a "application-identifier" "${prov_path}" | sed 's/.*<string>//;s/<\/string>.*//' | sed 's/^[A-Z0-9]*\.//' | tr -d '[:space:]'`;
        try {
          targetBundleId = execSync(fallbackCmd).toString().trim();
        } catch (e) {
          console.error("Fallback extraction failed as well.");
        }
      }

      // Final fallback: use a generic ID if extraction fails completely
      if (!targetBundleId) {
        console.log("Could not extract Bundle ID, using wildcard/fallback");
        targetBundleId = "com.ntxa.signed.app"; 
      }

      console.log(`Target Identity Found: ${targetBundleId}`);

      // 2. THE FORCE SIGN COMMAND
      console.log("Step 2: Executing Force Signature...");
      // Use double quotes for paths to handle spaces, and escape single quotes if any (though unlikely)
      const signCommand = `./zsign -k "${p12_path}" -p "${password}" -m "${prov_path}" -b "${targetBundleId}" -f -z 9 -o "${outputIpa}" "${inputIpa}"`;
      
      console.log(`Executing: ${signCommand}`);
      const signOutput = execSync(signCommand).toString();
      console.log("zsign output:", signOutput);

      if (fs.existsSync(outputIpa)) {
        console.log("--- SUCCESS: IPA IS READY FOR INSTALLATION ---");
        res.json({ 
          success: true, 
          message: "✅ تم التوقيع بنجاح!", 
          downloadUrl: `/signed_apps/${outputFilename}`,
          filename: outputFilename,
          bundleId: targetBundleId
        });
      } else {
        throw new Error("Output file not found after signing. zsign might have failed silently.");
      }
    } catch (error: any) {
      console.error("Critical Error during signing:", error);
      res.status(500).json({ 
        error: "❌ فشل التوقيع.. تأكد من الشهادة وكلمة السر.", 
        details: error.message,
        stdout: error.stdout?.toString(),
        stderr: error.stderr?.toString()
      });
    }
  });

  // Serve signed apps
  app.use("/signed_apps", express.static(signedDir));

  // Manifest endpoint for itms-services installation
  app.get("/api/manifest/:filename", (req, res) => {
    const filename = req.params.filename;
    const ipaUrl = `${req.protocol}://${req.get('host')}/signed_apps/${filename}`;
    
    const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>items</key>
    <array>
        <dict>
            <key>assets</key>
            <array>
                <dict>
                    <key>kind</key>
                    <string>software-package</string>
                    <key>url</key>
                    <string>${ipaUrl}</string>
                </dict>
            </array>
            <key>metadata</key>
            <dict>
                <key>bundle-identifier</key>
                <string>com.app.signed</string>
                <key>bundle-version</key>
                <string>1.0</string>
                <key>kind</key>
                <string>software</string>
                <key>title</key>
                <string>Signed App</string>
            </dict>
        </dict>
    </array>
</dict>
</plist>`;

    res.set('Content-Type', 'text/xml');
    res.send(manifest);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
