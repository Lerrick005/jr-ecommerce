const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const inputDir = path.join(process.cwd(), "new-images");
  const outputDir = path.join(process.cwd(), "public", "uploads", "products");

  if (!fs.existsSync(inputDir)) {
    console.error("❌ Folder 'new-images' not found. Create it and add your photos.");
    process.exit(1);
  }

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const files = fs.readdirSync(inputDir);
  let successCount = 0;
  let failCount = 0;

  console.log("Found " + files.length + " files. Starting bulk upload...");

  for (const file of files) {
    if (!file.match(/\.(jpg|jpeg|png|webp|gif)$/i)) continue;

    const ext = path.extname(file);
    const slug = path.basename(file, ext);
    const sourcePath = path.join(inputDir, file);
    const destFilename = slug + ext;
    const destPath = path.join(outputDir, destFilename);
    const publicUrl = "/uploads/products/" + destFilename;

    fs.copyFileSync(sourcePath, destPath);

    const product = await prisma.product.findUnique({ where: { slug } });

    if (!product) {
      console.log("⚠️ No product found for slug: " + slug);
      failCount++;
      continue;
    }

    await prisma.productImage.deleteMany({ where: { productId: product.id } });
    await prisma.productImage.create({
      data: { productId: product.id, url: publicUrl, position: 0, altText: product.name }
    });

    console.log("✅ Updated: " + product.name);
    successCount++;
  }

  console.log("\nDone. " + successCount + " updated. " + failCount + " failed.");
}

main().finally(() => prisma.$disconnect());