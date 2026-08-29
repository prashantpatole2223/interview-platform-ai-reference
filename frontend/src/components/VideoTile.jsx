import { useEffect, useRef } from 'react';

/**
 * Renders a single video feed (local or remote) inside a labeled tile.
 * `muted` should be true for the local tile to avoid hearing yourself echo.
 */
const VideoTile = ({ stream, name, isLocal = false, isCameraOn = true, isMicOn = true }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-800">
      {stream && isCameraOn ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-800">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-600 text-xl font-semibold text-white">
            {name?.[0]?.toUpperCase() || '?'}
          </div>
        </div>
      )}

      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/50 px-2 py-1">
        {!isMicOn && (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5 text-red-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6v6a3 3 0 006 0V6a3 3 0 10-6 0z" />
          </svg>
        )}
        <span className="text-xs font-medium text-white">
          {name} {isLocal ? '(You)' : ''}
        </span>
      </div>
    </div>
  );
};

export default VideoTile;
