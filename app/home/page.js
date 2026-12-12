// 신규 파일: 임시 홈 화면

import Link from "next/link";

export default function HomePage() {
    return (
        <main style={{
            minHeight: "100vh",
            background: "linear-gradient(120deg, #e1edf7, #e3f4ef)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "Arial, sans-serif",
            color: "#203b54"
        }}>
            <h1 style={{ fontSize: 48, marginBottom: 10 }}>
                MyStyleAI
            </h1>

            <p style={{ color: "#657b8a", marginBottom: 40 }}>
                Find Your Own Style
            </p>

            <Link href="/" style={{
                background: "#203b54",
                color: "white",
                padding: "16px 32px",
                borderRadius: 10,
                textDecoration: "none",
                fontWeight: 600
            }}>
                나의 옷장
            </Link>

            <p style={{
                marginTop: 30,
                fontSize: 12,
                color: "#82959f"
            }}>
                Temporary Home · MyStyleAI
            </p>
        </main>
    );
}