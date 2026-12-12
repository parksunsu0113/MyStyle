"use client";

"use client";

// 추가: 홈 화면 이동에 필요한 기능
import Link from "next/link";

import { useState } from "react";

export default function Home() {
  const [name, setName] = useState("");
  const [feature, setFeature] = useState("");
  const [category, setCategory] = useState("");
  const [clothes, setClothes] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [image, setImage] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState("idle");
  const [scanMessage, setScanMessage] = useState("");

  function resetForm() {
    setName("");
    setFeature("");
    setCategory("");
    setImage("");
    setScanStatus("idle");
    setScanMessage("");
  }

  // 선택한 사진을 검증한 뒤 서버에서 의류 정보를 분석해 입력합니다.
  const scanImage = async (event) => {
    const file = event.target.files?.[0];

    if (!file || scanning) return;

    resetForm();
    setScanStatus("pending");

    if (
      !["image/jpeg", "image/png", "image/webp"]
        .includes(file.type)
    ) {
      setScanStatus("invalid");
      setScanMessage("지원하지 않는 사진 형식입니다.");
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setScanStatus("invalid");
      setScanMessage("4MB 이하의 사진을 선택해주세요.");
      return;
    }

    setScanning(true);
    setScanMessage(
      "AI가 의상을 분석하고 이미지를 생성하고 있습니다..."
    );

    try {
      const preview = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;

        reader.readAsDataURL(file);
      });

      setImage(preview);

      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/scan", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      if (!data.isClothing) {
        setScanStatus("invalid");
        setScanMessage(
          data.message || "의상이 아닙니다."
        );
        return;
      }

      // AI 분석 결과 자동 입력
      setName(data.name);
      setFeature(data.feature);
      setCategory(data.category);

      setScanStatus("valid");

      if (data.generatedImage) {
        setImage(data.generatedImage);
        setScanMessage(
          "AI 의상 분석 및 상품 이미지 생성 완료!"
        );
      } else {
        setScanMessage(
          "AI 분석 완료! 이미지 생성에 실패하여 원본 사진을 사용합니다."
        );
      }

    } catch (error) {
      setScanStatus("invalid");
      setScanMessage(
        error.message || "사진 분석에 실패했습니다."
      );
    } finally {
      setScanning(false);
    }
  };

  // 분석 중이거나 필수 입력이 빠진 항목은 옷장 목록에 추가하지 않습니다.
  const addClothes = () => {
    if (
      scanning ||
      scanStatus === "invalid" ||
      scanStatus === "pending"
    ) {
      alert("유효한 의상 사진을 등록해주세요.");
      return;
    }

    if (!name.trim() || !feature.trim() || !category) {
      alert("모든 항목을 입력해주세요.");
      return;
    }

    const newClothes = {
      id: Date.now(),
      name: name.trim(),
      feature: feature.trim(),
      category,
      image
    };

    setClothes(prev => [...prev, newClothes]);

    resetForm();
    setShowForm(false);
  };

  return (
    <main className="container">

      {/* 옷장 제목과 옷 등록 화면을 여는 동작을 표시합니다. */}
<header className="header">

    <div>
        {/* 추가: 홈 화면 이동 버튼 */}
        <Link href="/home" className="home-button">
            ← Home
        </Link>

        <h1>나의 옷장</h1>
    </div>

    <button
        className="open-button"
        onClick={() => {
            resetForm();
            setShowForm(true);
        }}
        disabled={scanning}
    >
        + 옷 추가
    </button>

</header>

      {showForm && (
        <section className="form-box">

          <h2>옷 정보 입력</h2>

          {/* 사진 업로드 */}
          <div className="input-group">
            <label>의상 사진</label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={scanImage}
              disabled={scanning}
            />

            <label>카메라로 촬영</label>

            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={scanImage}
              disabled={scanning}
            />

            {image && (
              <img
                src={image}
                alt="의상 미리보기"
                className="clothing-preview"
              />
            )}

            {scanMessage && (
              <p className={
                scanStatus === "invalid"
                  ? "scan-error"
                  : "scan-message"
              }>
                {scanMessage}
              </p>
            )}
          </div>

          {/* 옷 이름 */}
          <div className="input-group">
            <label>옷 이름</label>

            <input
              type="text"
              placeholder="옷 이름을 입력하세요."
              value={name}
              onChange={e => setName(e.target.value)}
              disabled={scanning}
            />
          </div>

          {/* 옷 특징 */}
          <div className="input-group">
            <label>옷의 특징</label>

            <textarea
              placeholder="옷의 특징을 입력하세요."
              value={feature}
              onChange={e => setFeature(e.target.value)}
              disabled={scanning}
            />
          </div>

          {/* 옷 종류 */}
          <div className="input-group">
            <label>옷 종류</label>

            <div className="category-group">
              {[
                "상의",
                "하의",
                "신발",
                "기타(장신구 포함)"
              ].map(item => (
                <label
                  key={item}
                  className="category-item"
                >
                  <input
                    type="radio"
                    name="category"
                    value={item}
                    checked={category === item}
                    onChange={e =>
                      setCategory(e.target.value)
                    }
                    disabled={scanning}
                  />

                  {item}
                </label>
              ))}
            </div>
          </div>

          <div className="form-buttons">

            <button
              className="cancel-button"
              disabled={scanning}
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
            >
              취소
            </button>

            <button
              className="add-button"
              onClick={addClothes}
              disabled={
                scanning ||
                scanStatus === "invalid" ||
                scanStatus === "pending"
              }
            >
              {scanning
                ? "AI 분석 중..."
                : "옷 추가하기"}
            </button>

          </div>
        </section>
      )}

      {/* 등록한 옷 목록 */}
      <section className="clothes-grid">

        {clothes.map(item => (
          <div
            className="clothes-card"
            key={item.id}
          >

            {item.image && (
              <img
                src={item.image}
                alt={item.name}
                className="clothing-image"
              />
            )}

            <h3>{item.name}</h3>
            <p>{item.feature}</p>

            <span className="category-tag">
              {item.category}
            </span>

          </div>
        ))}

      </section>
    </main>
  );
}