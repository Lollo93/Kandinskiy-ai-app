
import { useState, useCallback, useEffect } from 'react';

export const useWebcam = () => {
  const [isWebcamOn, setIsWebcamOn] = useState(false);
  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);

  const stopWebcam = useCallback(() => {
    if (webcamStream) {
      webcamStream.getTracks().forEach((track) => track.stop());
      setWebcamStream(null);
      setIsWebcamOn(false);
    }
  }, [webcamStream]);

  const startWebcam = useCallback(async () => {
    stopWebcam(); // Ensure any previous stream is stopped
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setWebcamStream(stream);
      setIsWebcamOn(true);
    } catch (error) {
      console.error('Error accessing webcam:', error);
      setIsWebcamOn(false);
    }
  }, [stopWebcam]);

  const toggleWebcam = useCallback(() => {
    if (isWebcamOn) {
      stopWebcam();
    } else {
      startWebcam();
    }
  }, [isWebcamOn, startWebcam, stopWebcam]);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      stopWebcam();
    };
  }, [stopWebcam]);

  return { isWebcamOn, toggleWebcam, webcamStream };
};
