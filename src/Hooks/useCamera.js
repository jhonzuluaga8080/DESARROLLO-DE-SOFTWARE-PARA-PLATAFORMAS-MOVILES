import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

export const useCamera = () => {
  // Foto pequeña (480 px) como dataUrl: así cabe en un documento de Firestore (máx. 1 MB)
  const takePhoto = async () => {
    const image = await Camera.getPhoto({
      quality: 55,
      width: 480,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt, // el usuario elige: cámara o galería
    });
    return image.dataUrl;
  };

  return { takePhoto };
};
