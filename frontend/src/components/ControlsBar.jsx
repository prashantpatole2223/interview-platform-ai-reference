const IconButton = ({ active, onClick, activeIcon, inactiveIcon, activeLabel, inactiveLabel, danger }) => (
  <button
    onClick={onClick}
    aria-label={active ? activeLabel : inactiveLabel}
    className={`flex h-12 w-12 items-center justify-center rounded-full transition ${
      danger
        ? 'bg-red-600 text-white hover:bg-red-700'
        : active
        ? 'bg-slate-700 text-white hover:bg-slate-600'
        : 'bg-red-100 text-red-600 hover:bg-red-200'
    }`}
  >
    {active ? activeIcon : inactiveIcon}
  </button>
);

const MicOnIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
  </svg>
);
const MicOffIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6v6a3 3 0 006 0V6a3 3 0 10-6 0zM3 3l18 18" />
  </svg>
);
const CamOnIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
  </svg>
);
const CamOffIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
  </svg>
);
const LeaveIcon = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const ControlsBar = ({ isMicOn, isCameraOn, onToggleMic, onToggleCamera, onLeave }) => {
  return (
    <div className="flex items-center justify-center gap-4 rounded-2xl bg-slate-900/95 px-6 py-4">
      <IconButton
        active={isMicOn}
        onClick={onToggleMic}
        activeIcon={MicOnIcon}
        inactiveIcon={MicOffIcon}
        activeLabel="Mute microphone"
        inactiveLabel="Unmute microphone"
      />
      <IconButton
        active={isCameraOn}
        onClick={onToggleCamera}
        activeIcon={CamOnIcon}
        inactiveIcon={CamOffIcon}
        activeLabel="Turn off camera"
        inactiveLabel="Turn on camera"
      />
      <IconButton danger onClick={onLeave} activeIcon={LeaveIcon} inactiveIcon={LeaveIcon} activeLabel="Leave call" inactiveLabel="Leave call" active />
    </div>
  );
};

export default ControlsBar;
