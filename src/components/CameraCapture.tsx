"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Camera, Image as ImageIcon, RefreshCw, Sparkles, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";

interface CameraCaptureProps {
  onAnalyzed?: (mealId: string) => void;
}

export function CameraCapture({ onAnalyzed }: CameraCaptureProps) {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mealType, setMealType] = useState<string>("lunch");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Iniciar Câmera Web / Stream
  const startCamera = async () => {
    setError(null);
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.warn("Não foi possível abrir a câmera diretamente, fallback para input de arquivo:", err);
      setIsCameraActive(false);
      fileInputRef.current?.click();
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  // Capturar foto do vídeo
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const file = new File([blob], `refeicao-${Date.now()}.jpg`, { type: "image/jpeg" });
              setSelectedFile(file);
              setPreviewUrl(URL.createObjectURL(blob));
              stopCamera();
            }
          },
          "image/jpeg",
          0.85
        );
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      stopCamera();
    }
  };

  const handleRetake = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
    stopCamera();
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);
      formData.append("meal_type", mealType);

      const res = await fetch("/api/meals/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Erro ao processar imagem.");
      }

      if (data.meal?.id) {
        if (onAnalyzed) {
          onAnalyzed(data.meal.id);
        } else {
          router.push(`/meal/${data.meal.id}`);
        }
      }
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro ao analisar a refeição.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const mealTypes = [
    { id: "breakfast", label: "Café" },
    { id: "lunch", label: "Almoço" },
    { id: "dinner", label: "Jantar" },
    { id: "snack", label: "Lanche" },
  ];

  return (
    <div className="w-full max-w-lg mx-auto space-y-4">
      {/* Seletor de Tipo de Refeição */}
      <div className="flex items-center justify-between p-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
        {mealTypes.map((type) => (
          <button
            key={type.id}
            type="button"
            onClick={() => setMealType(type.id)}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
              mealType === type.id
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* Área Principal de Câmera / Preview */}
      <Card className="overflow-hidden border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-white shadow-lg min-h-[320px] flex flex-col justify-center relative">
        <canvas ref={canvasRef} className="hidden" />

        {/* 1. Modo Câmera Ao Vivo */}
        {isCameraActive && (
          <div className="relative w-full h-[360px] bg-black flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              autoPlay
              muted
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-0 right-0 flex justify-center items-center gap-4">
              <Button
                variant="destructive"
                size="sm"
                onClick={stopCamera}
                className="rounded-full px-4"
              >
                Cancelar
              </Button>
              <button
                type="button"
                onClick={capturePhoto}
                className="h-16 w-16 rounded-full border-4 border-white bg-emerald-500 hover:bg-emerald-600 shadow-xl flex items-center justify-center active:scale-90 transition-transform"
              >
                <Camera className="h-7 w-7 text-white" />
              </button>
            </div>
          </div>
        )}

        {/* 2. Modo Preview da Foto Selecionada */}
        {!isCameraActive && previewUrl && (
          <div className="relative w-full">
            <img
              src={previewUrl}
              alt="Preview do prato"
              className="w-full h-[360px] object-cover"
            />
            <div className="absolute top-3 right-3">
              <Badge className="bg-black/60 backdrop-blur-md text-white border-white/20">
                Foto pronta
              </Badge>
            </div>
          </div>
        )}

        {/* 3. Modo Inicial (Sem Foto e Sem Câmera Ativa) */}
        {!isCameraActive && !previewUrl && (
          <CardContent className="p-8 text-center flex flex-col items-center justify-center space-y-4">
            <div className="h-20 w-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Camera className="h-10 w-10" />
            </div>
            <div>
              <h4 className="text-base font-semibold text-white">Fotografe sua refeição</h4>
              <p className="text-xs text-zinc-400 max-w-xs mt-1">
                Tire uma foto clara do prato para identificação dos alimentos e porções.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 w-full pt-2">
              <Button
                type="button"
                onClick={startCamera}
                className="flex-1 items-center gap-2 bg-emerald-600 hover:bg-emerald-700"
              >
                <Camera className="h-4 w-4" />
                <span>Abrir Câmera</span>
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 items-center gap-2"
              >
                <ImageIcon className="h-4 w-4" />
                <span>Escolher da Galeria</span>
              </Button>
            </div>
          </CardContent>
        )}

        {/* Input Oculto de Arquivo */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
      </Card>

      {/* Exibição de Erro */}
      {error && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Botões de Ação quando a Imagem está Selecionada */}
      {previewUrl && (
        <div className="flex gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleRetake}
            disabled={isAnalyzing}
            className="flex-1"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Nova Foto
          </Button>

          <Button
            type="button"
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 font-semibold"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Analisando com IA...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Analisar Prato
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
