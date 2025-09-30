import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Settings, BarChart3, Timer, Volume2, VolumeX } from 'lucide-react';

const PomodoroTimer = () => {
  // Timer states
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isActive, setIsActive] = useState(false);
  const [currentMode, setCurrentMode] = useState('work'); // 'work', 'shortBreak', 'longBreak'
  const [cycleCount, setCycleCount] = useState(0);
  
  // Settings
  const [settings, setSettings] = useState({
    workTime: 25,
    shortBreak: 5,
    longBreak: 15,
    autoStart: false,
    soundEnabled: true,
    notifications: true
  });
  
  // UI states
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  
  // Statistics
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalFocusTime: 0,
    dailyStreak: 0,
    lastSessionDate: null
  });

  const intervalRef = useRef(null);
  const audioRef = useRef(null);

  // Mode configurations
  const modes = {
    work: {
      label: 'Focus Time',
      duration: settings.workTime * 60,
      color: 'from-lime-900 to-lime-900',
      bgColor: 'from-lime-50 to-lime-50',
      nextMode: cycleCount > 0 && (cycleCount + 1) % 4 === 0 ? 'longBreak' : 'shortBreak'
    },
    shortBreak: {
      label: 'Short Break',
      duration: settings.shortBreak * 60,
      color: 'from-lime-900 to-lime-900',
      bgColor: 'from-lime-50 to-lime-50',
      nextMode: 'work'
    },
    longBreak: {
      label: 'Long Break',
      duration: settings.longBreak * 60,
      color: 'from-lime-900 to-lime-900',
      bgColor: 'from-lime-50 to-lime-50',
      nextMode: 'work'
    }
  };

  const currentModeConfig = modes[currentMode];

  // Initialize timer when mode or settings change
  useEffect(() => {
    if (!isActive) {
      setTimeLeft(currentModeConfig.duration);
    }
  }, [currentMode, settings, isActive]);

  // Main timer logic
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      // Timer finished
      handleTimerComplete();
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isActive, timeLeft]);

  // Handle timer completion
  const handleTimerComplete = useCallback(() => {
    setIsActive(false);
    
    // Update statistics
    if (currentMode === 'work') {
      setCycleCount(prev => prev + 1);
      setStats(prev => ({
        ...prev,
        totalSessions: prev.totalSessions + 1,
        totalFocusTime: prev.totalFocusTime + settings.workTime,
        lastSessionDate: new Date().toDateString()
      }));
    }

    // Play completion sound
    if (settings.soundEnabled && audioRef.current) {
      audioRef.current.play().catch(e => console.log('Audio play failed:', e));
    }

    // Show browser notification
    if (settings.notifications && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(`${currentModeConfig.label} Complete!`, {
        body: `Time for ${modes[currentModeConfig.nextMode].label.toLowerCase()}`,
        icon: '⏰'
      });
    }

    // Auto-switch to next mode
    setTimeout(() => {
      setCurrentMode(currentModeConfig.nextMode);
      if (settings.autoStart) {
        setIsActive(true);
      }
    }, 1000);
  }, [currentMode, settings, currentModeConfig]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Control functions
  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(currentModeConfig.duration);
  };

  const switchMode = (mode) => {
    setCurrentMode(mode);
    setIsActive(false);
    setTimeLeft(modes[mode].duration);
  };

  const updateSettings = (newSettings) => {
    setSettings(newSettings);
    setShowSettings(false);
    // Reset current timer to new duration
    if (!isActive) {
      setTimeLeft(modes[currentMode].duration);
    }
  };

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate progress percentage
  const progress = ((currentModeConfig.duration - timeLeft) / currentModeConfig.duration) * 100;

  // Get motivational message
  const getMotivationalMessage = () => {
    if (currentMode === 'work') {
      if (progress < 25) return "Let's focus!";
      if (progress < 50) return "You're doing great!";
      if (progress < 75) return "Keep going strong!";
      return "Almost there!";
    } else {
      return "Take a well-deserved break!";
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${currentModeConfig.bgColor} transition-all duration-1000`}>
      <div className="container mx-auto px-4 py-8 ">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold text-lime-900 mb-4 flex items-center justify-center gap-3">
            <Timer className="w-12 h-12 text-lime-900" />
            Pomodoro
          </h1>
          <p className="text-gray-600 text-lg">Master your focus, one session at a time</p>
        </div>

        {/* Mode Selector */}
        <div className="flex flex-wrap justify-center mb-8 ">
          <div className='flex gap-4 w-max p-6 shadow-[inset_0_2px_10px_0_rgba(0,0,0,0.4)] rounded'>
          {Object.entries(modes).map(([key, mode]) => (
            <button
              key={key}
              onClick={() => switchMode(key)}
              disabled={isActive}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-2 shadow-2xl ${
                currentMode === key
                  ? `bg-gradient-to-r ${mode.color} text-white shadow-lg scale-105`
                  : 'bg-white/80 text-lime-900 hover:bg-white hover:shadow-md disabled:opacity-50'
              }`}
            >
             
              <span className="inline">{mode.label}</span>
            </button>
          ))}
          </div>
        </div>

        {/* Main Timer Card */}
            
            {/* Progress Ring */}
            <div className="relative max-w-lg h-50 mx-auto  mb-8">
             
              {/* Timer Display */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className={`text-6xl md:text-7xl font-mono font-bold bg-gradient-to-r ${currentModeConfig.color} bg-clip-text text-transparent mb-2`}>
                  {formatTime(timeLeft)}
                </div>
                <div className="text-gray-600 font-medium text-lg mb-2">
                  {currentModeConfig.label}
                </div>
                <div className="text-sm text-gray-500">
                  {getMotivationalMessage()}
                </div>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex justify-center gap-4 mb-6">
              <button
                onClick={toggleTimer}
                className={`bg-gradient-to-r ${currentModeConfig.color} text-white p-4 rounded-full shadow-[0_0_15px_rgba(0,0,0,0.5)] active:shadow-[inset_0_2px_10px_0_rgba(0,0,0,0.4)] hover:shadow-xl transform hover:scale-105 transition-all duration-200`}
              >
                {isActive ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
              </button>
              
              <button
                onClick={resetTimer}
                className="bg-lime-50 text-lime-900 p-4 rounded-full  shadow-[0_0_15px_rgba(0,0,0,0.3)] active:shadow-[inset_0_2px_10px_0_rgba(0,0,0,0.4)] transform hover:scale-105 transition-all duration-200 "
              >
                <RotateCcw className="w-8 h-8" />
              </button>
            </div>

            {/* Session Counter */}
            <div className="text-center mb-4">
              <div className="text-2xl font-bold text-gray-800 mb-1">
                Session {cycleCount + 1}
              </div>
              <div className="text-sm text-gray-600">
                Completed: {stats.totalSessions} sessions
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => setShowSettings(true)}
                className="flex-1 bg-lime-50  shadow-[0_0_15px_rgba(0,0,0,0.2)] text-gray-700 py-3 px-4 rounded-xl font-semibold active:shadow-[inset_0_2px_10px_0_rgba(0,0,0,0.4)]  transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Settings className="w-5 h-5" />
                <span className="hidden sm:inline">Settings</span>
              </button>
              
              <button
                onClick={() => setShowStats(true)}
                className="flex-1 bg-lime-50 shadow-[0_0_15px_rgba(0,0,0,0.2)] text-gray-700 py-3 px-4 rounded-xl font-semibold active:shadow-[inset_0_2px_10px_0_rgba(0,0,0,0.4)] transition-all duration-200 flex items-center justify-center gap-2"
              >
                <BarChart3 className="w-5 h-5" />
                <span className="hidden sm:inline">Stats</span>
              </button>
            </div>
          
        

        {/* Settings Modal */}
        {showSettings && (
          <SettingsModal
            settings={settings}
            onSave={updateSettings}
            onClose={() => setShowSettings(false)}
          />
        )}

        {/* Stats Modal */}
        {showStats && (
          <StatsModal
            stats={stats}
            cycleCount={cycleCount}
            onClose={() => setShowStats(false)}
          />
        )}

        {/* Hidden audio element for notifications */}
        <audio ref={audioRef} preload="auto">
          <source src="https://actions.google.com/sounds/v1/alarms/beep_short.ogg" type="audio/ogg" />
          <source src="https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg" type="audio/ogg" />
        </audio>
      </div>
    </div>
  );
};

// Settings Modal Component
const SettingsModal = ({ settings, onSave, onClose }) => {
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    onSave(localSettings);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          {/* Time Settings */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Time Settings (minutes)</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Work Time: {localSettings.workTime} min
                </label>
                <input
                  type="range"
                  min="1"
                  max="60"
                  value={localSettings.workTime}
                  onChange={(e) => setLocalSettings(prev => ({ ...prev, workTime: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Short Break: {localSettings.shortBreak} min
                </label>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={localSettings.shortBreak}
                  onChange={(e) => setLocalSettings(prev => ({ ...prev, shortBreak: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Long Break: {localSettings.longBreak} min
                </label>
                <input
                  type="range"
                  min="1"
                  max="60"
                  value={localSettings.longBreak}
                  onChange={(e) => setLocalSettings(prev => ({ ...prev, longBreak: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Other Settings */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Preferences</h3>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={localSettings.autoStart}
                  onChange={(e) => setLocalSettings(prev => ({ ...prev, autoStart: e.target.checked }))}
                  className="mr-3"
                />
                Auto-start next session
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={localSettings.soundEnabled}
                  onChange={(e) => setLocalSettings(prev => ({ ...prev, soundEnabled: e.target.checked }))}
                  className="mr-3"
                />
                Sound notifications
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={localSettings.notifications}
                  onChange={(e) => setLocalSettings(prev => ({ ...prev, notifications: e.target.checked }))}
                  className="mr-3"
                />
                Browser notifications
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 px-4 bg-lime-900 text-white rounded-xl font-semibold  transition-all"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

// Stats Modal Component
const StatsModal = ({ stats, cycleCount, onClose }) => {
  const todayStats = {
    sessions: stats.lastSessionDate === new Date().toDateString() ? cycleCount : 0,
    focusTime: Math.round(stats.totalFocusTime / 60)
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Statistics</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-gray-100 rounded-xl shadow-inner shadow-gray-400">
              <div className="text-3xl font-bold   text-gray-600 mb-1">{stats.totalSessions}</div>
              <div className="text-sm text-gray-600">Total Sessions</div>
            </div>
            
            <div className="text-center p-4 bg-gray-100 rounded-xl shadow-inner shadow-gray-400 ">
              <div className="text-3xl font-bold text-gray-600 mb-1">{todayStats.focusTime}h</div>
              <div className="text-sm text-gray-600">Focus Time</div>
            </div>
          </div>

          <div className="text-center p-4 bg-gray-100 shadow-inner shadow-gray-400 rounded-xl">
            <div className="text-2xl font-bold text-gray-600 mb-1">{cycleCount}</div>
            <div className="text-sm text-gray-600">Current Session</div>
          </div>

          <div className="text-center text-gray-600">
            <p className="text-sm">Keep up the great work! </p>
            <p className="text-xs mt-1">Consistency is key to productivity</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 py-3 px-4 bg-lime-900 text-white rounded-xl font-semibold hover:shadow-2xl transition-all"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default PomodoroTimer;