import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

export const useCamera = () => {
  // Devuelve la foto como dataUrl (para poder dibujarle la marca de agua en un canvas)
  const takePhoto = async () => {
    const image = await Camera.getPhoto({
      quality: 85,
      width: 1280,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
    });
    return image.dataUrl;
  };

  return { takePhoto };
};
