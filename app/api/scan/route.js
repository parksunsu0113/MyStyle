import { GoogleGenAI } from "@google/genai";
import { generateClothingImage } from "./generate.js";

export const runtime = "nodejs";

// 이미지 업로드를 검증하고 Gemini 분석 및 상품 이미지 생성을 서버에서 처리합니다.
export async function POST(request) {
    try {
        const formData = await request.formData();
        const image = formData.get("image");

        if (!(image instanceof File)) {
            return Response.json(
                { error: "사진을 업로드해주세요." },
                { status: 400 }
            );
        }

        // 화면 측 검사와 별개로 API에서도 형식과 크기를 확인합니다.
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(image.type)) {
            return Response.json(
                { error: "JPG, PNG, WEBP 사진만 가능합니다." },
                { status: 400 }
            );
        }

        if (image.size > 4 * 1024 * 1024) {
            return Response.json(
                { error: "사진은 4MB 이하여야 합니다." },
                { status: 400 }
            );
        }

        const base64 = Buffer.from(
            await image.arrayBuffer()
        ).toString("base64");

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",

            contents: [{
                role: "user",
                parts: [
                    {
                        text: `
                        사진에 있는 물건을 분석해.

                        의류, 신발, 착용 가능한 장신구인지
                        먼저 판단해.

                        의상이 아니라면 isClothing은 false.
                        name, feature, category는 빈 문자열.

                        의상이라면 isClothing은 true.

                        name: 의상의 이름
                        feature: 색상, 형태, 디자인 등 특징
                        category: 다음 중 반드시 하나만 선택.

                        상의
                        하의
                        신발
                        기타(장신구 포함)

                        사진 속에서 확인할 수 없는 정보는
                        추측하지 마.

                        사진이 불명확하거나 의상이 여러 개라
                        대상을 특정할 수 없으면 등록을 거부해.

                        결과는 한국어로 작성해.
                        `
                    },
                    {
                        inlineData: {
                            mimeType: image.type,
                            data: base64
                        }
                    }
                ]
            }],

            config: {
                responseMimeType: "application/json",
                responseJsonSchema: {
                    type: "object",
                    properties: {
                        isClothing: { type: "boolean" },
                        name: { type: "string" },
                        feature: { type: "string" },
                        category: {
                            type: "string",
                            enum: [
                                "",
                                "상의",
                                "하의",
                                "신발",
                                "기타(장신구 포함)"
                            ]
                        }
                    },
                    required: [
                        "isClothing",
                        "name",
                        "feature",
                        "category"
                    ]
                }
            }
        });

        const result = JSON.parse(response.text);

        if (!result.isClothing) {
            return Response.json({
                isClothing: false,
                message: "의상이 아니거나 분석하기 어려운 사진입니다."
            });
        }

        const categories = [
            "상의",
            "하의",
            "신발",
            "기타(장신구 포함)"
        ];

        if (
            !result.name?.trim() ||
            !result.feature?.trim() ||
            !categories.includes(result.category)
        ) {
            return Response.json(
                { error: "의상 분석 결과가 불완전합니다." },
                { status: 422 }
            );
        }

        // 분석 결과는 유지하고, 이미지 생성에 실패해도 원본 사진으로 등록할 수 있게 합니다.
        let generatedImage = null;

        try {
            generatedImage = await generateClothingImage(image);
        } catch (error) {
            console.error("이미지 생성 실패:", error.message);
        }

        return Response.json({
            ...result,
            generatedImage
        });

    } catch (error) {
        console.error("의상 분석 오류:", error.status ?? error.name);

        return Response.json(
            { error: "AI 분석에 실패했습니다." },
            { status: 500 }
        );
    }
}