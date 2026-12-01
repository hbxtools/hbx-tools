# HBX Tools

Official **HBX Marketing** toolkit — Token Extractor, 2FA Code Generator, and US Name Generator.

---

## GitHub দিয়ে APK বানানোর নিয়ম (How to Convert to APK using GitHub)

এই প্রজেক্টে **Capacitor Android** এবং **GitHub Actions (`.github/workflows/build-apk.yml`)** আগে থেকেই সেটআপ করা আছে। আপনি শুধু GitHub-এ আপলোড করলেই অটোমেটিক `.apk` ফাইল তৈরি হয়ে যাবে।

### ধাপ ১: GitHub-এ কোড আপলোড করুন
1. GitHub-এ একটি নতুন repository তৈরি করুন (যেমন: `hbx-tools`)।
2. এই পুরো প্রজেক্টের ফাইলগুলো (অবশ্যই `.github` ফোল্ডারসহ) ওই repository-তে push বা upload করুন:
   ```bash
   git init
   git add .
   git commit -m "Initial HBX Tools APK setup"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/hbx-tools.git
   git push -u origin main
   ```

### ধাপ ২: GitHub Actions থেকে APK ডাউনলোড করুন
1. GitHub-এ আপনার repository-এর **Actions** ট্যাবে যান।
2. **Build HBX Tools APK** workflow-টি অটোমেটিক চলতে দেখবেন (প্রথমবার ২-৪ মিনিট সময় লাগতে পারে)।
3. Build সফলভাবে শেষ হলে (`✅`) ওই workflow run-এর ভেতরে ঢুকুন।
4. একদম নিচে **Artifacts** সেকশনে **`HBX-Tools-APK`** দেখতে পাবেন — সেটি ডাউনলোড করে zip extract করলেই ভেতরে **`HBX-Tools.apk`** পেয়ে যাবেন।

> চাইলে পরবর্তীতে **Actions → Build HBX Tools APK → Run workflow** বাটনে ক্লিক করেও ম্যানুয়ালি নতুন APK বিল্ড করতে পারবেন।

---

## Local Development

```bash
npm install
npm run dev
```

To build locally:

```bash
npm run build
```
