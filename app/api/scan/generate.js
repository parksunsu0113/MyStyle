import sharp from "sharp";

// Cloudflare Workers AI로 옷 사진을 상품 이미지 형태로 변환해 data URL로 반환합니다.
export async function generateClothingImage(image) {
    const token = process.env.CLOUDFLARE_API_TOKEN;
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;

    if (!token || !accountId) {
        throw new Error("Cloudflare 환경변수가 없습니다.");
    }

    // 업로드 원본을 방향에 맞춰 돌리고 크기를 제한해 API 입력용 JPEG로 변환합니다.
    const resized = await sharp(
        Buffer.from(await image.arrayBuffer())
    )
        .rotate()
        .resize(480, 480, {
            fit: "inside",
            withoutEnlargement: true
        })
        .jpeg()
        .toBuffer();

    const form = new FormData();

    form.append("prompt", `
        Create a clean e-commerce product photograph
        of the clothing item in the reference image.

        Preserve its original colors, patterns,
        shape, design and details.

        Show only the clothing item.
        Remove people, mannequins and background.
        Center the garment on a plain white background.

        Professional studio lighting.
        Realistic fabric texture.
        No additional clothes.
        No additional accessories.
        No text or watermark.
    `);

    form.append("width", "512");
    form.append("height", "512");

    form.append(
        "input_image_0",
        new Blob([resized], {
            type: "image/jpeg"
        }),
        "clothing.jpg"
    );

    const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-2-klein-4b`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: form,
            signal: AbortSignal.timeout(60000)
        }
    );

    if (!response.ok) {
        const errorText = await response.text();

        console.error("Cloudflare 상세 오류:", errorText);

        throw new Error(
            `Cloudflare 오류: ${response.status}`
        );
    }

    const data = await response.json();

    if (!data.success || !data.result?.image) {
        throw new Error("이미지 생성 실패");
    }

    const generated = await sharp(
        Buffer.from(data.result.image, "base64")
    )
        .jpeg({ quality: 85 })
        .toBuffer();

    return `data:image/jpeg;base64,${generated.toString("base64")}`;
}