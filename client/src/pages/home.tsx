import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Church } from "lucide-react";
import { Expand, Minimize, Play, Square, RotateCcw, Clock } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ThemeSelector } from "@/components/theme-selector";
import { SettingsDialog } from "@/components/settings-dialog";

interface TimeState {
  hours: number;
  minutes: number;
  seconds: number;
  isRunning: boolean;
}

interface Preset {
  id: string;
  name: string;
  hours: number;
  minutes: number;
}

interface ChurchSettings {
  name: string;
  logo?: string;
}

const padNumber = (num: number) => num.toString().padStart(2, '0');

const defaultPresets: Preset[] = [
  { id: '1', name: 'Worship Service', hours: 1, minutes: 30 },
  { id: '2', name: 'Sermon', hours: 0, minutes: 45 },
  { id: '3', name: 'Prayer Meeting', hours: 1, minutes: 0 },
];

export default function Home() {
  const [fullscreen, setFullscreen] = useState(false);
  const [timeInput, setTimeInput] = useState({ hours: "0", minutes: "0" });
  const [presets, setPresets] = useState<Preset[]>(() => {
    const savedPresets = localStorage.getItem('timerPresets');
    return savedPresets ? JSON.parse(savedPresets) : defaultPresets;
  });

  const [timeState, setTimeState] = useState<TimeState>(() => {
    const saved = localStorage.getItem('timerState');
    return saved ? JSON.parse(saved) : {
      hours: 0,
      minutes: 0,
      seconds: 0,
      isRunning: false
    };
  });

  const [churchSettings, setChurchSettings] = useState<ChurchSettings>(() => {
    const saved = localStorage.getItem('churchSettings');
    return saved ? JSON.parse(saved) : {
      name: "Your Church Name",
      logo: undefined
    };
  });

  useEffect(() => {
    localStorage.setItem('timerState', JSON.stringify(timeState));
  }, [timeState]);

  useEffect(() => {
    localStorage.setItem('timerPresets', JSON.stringify(presets));
  }, [presets]);

  useEffect(() => {
    localStorage.setItem('churchSettings', JSON.stringify(churchSettings));
  }, [churchSettings]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (timeState.isRunning) {
      interval = setInterval(() => {
        setTimeState(prev => {
          if (prev.hours === 0 && prev.minutes === 0 && prev.seconds === 0) {
            return { ...prev, isRunning: false };
          }

          let newSeconds = prev.seconds - 1;
          let newMinutes = prev.minutes;
          let newHours = prev.hours;

          if (newSeconds < 0) {
            newSeconds = 59;
            newMinutes--;
          }
          if (newMinutes < 0) {
            newMinutes = 59;
            newHours--;
          }

          return {
            hours: newHours,
            minutes: newMinutes,
            seconds: newSeconds,
            isRunning: true
          };
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [timeState.isRunning]);

  const handleStart = () => {
    if (!timeState.isRunning) {
      if (timeState.hours === 0 && timeState.minutes === 0 && timeState.seconds === 0) {
        const hours = parseInt(timeInput.hours) || 0;
        const minutes = parseInt(timeInput.minutes) || 0;
        setTimeState({
          hours,
          minutes,
          seconds: 0,
          isRunning: true
        });
      } else {
        setTimeState(prev => ({ ...prev, isRunning: true }));
      }
    }
  };

  const handleStop = () => {
    setTimeState(prev => ({ ...prev, isRunning: false }));
  };

  const handleReset = () => {
    setTimeInput({ hours: "0", minutes: "0" });
    setTimeState({
      hours: 0,
      minutes: 0,
      seconds: 0,
      isRunning: false
    });
  };

  const handlePresetSelect = (presetId: string) => {
    const preset = presets.find(p => p.id === presetId);
    if (preset) {
      setTimeInput({
        hours: preset.hours.toString(),
        minutes: preset.minutes.toString()
      });
      setTimeState({
        hours: preset.hours,
        minutes: preset.minutes,
        seconds: 0,
        isRunning: false
      });
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      document.exitFullscreen();
      setFullscreen(false);
    }
  };

  const handleSettingsChange = (newSettings: ChurchSettings) => {
    setChurchSettings(newSettings);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-between p-4 sm:p-8">
      <div className={`absolute top-4 right-4 ${fullscreen ? 'hidden' : ''} flex gap-2`}>
        <SettingsDialog settings={churchSettings} onSettingsChange={handleSettingsChange} />
        <ThemeSelector />
      </div>

      {!fullscreen ? (
        <Card className="w-full max-w-3xl">
          <CardContent className="pt-6">
            <div className="text-center mb-8">
              <div className="text-7xl sm:text-9xl font-bold tracking-wider font-mono">
                {padNumber(timeState.hours)}:{padNumber(timeState.minutes)}:{padNumber(timeState.seconds)}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1">
                <Input
                  type="number"
                  min="0"
                  max="23"
                  value={timeInput.hours}
                  onChange={(e) => setTimeInput(prev => ({ ...prev, hours: e.target.value }))}
                  placeholder="Hours"
                  className="text-lg"
                />
              </div>
              <div className="flex-1">
                <Input
                  type="number"
                  min="0"
                  max="59"
                  value={timeInput.minutes}
                  onChange={(e) => setTimeInput(prev => ({ ...prev, minutes: e.target.value }))}
                  placeholder="Minutes"
                  className="text-lg"
                />
              </div>
            </div>

            <div className="mb-6">
              <Select onValueChange={handlePresetSelect}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a preset timer" />
                </SelectTrigger>
                <SelectContent>
                  {presets.map((preset) => (
                    <SelectItem key={preset.id} value={preset.id}>
                      <div className="flex items-center">
                        <Clock className="mr-2 h-4 w-4" />
                        <span>{preset.name} ({preset.hours}h {preset.minutes}m)</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-wrap gap-4 justify-center">
              <Button
                size="lg"
                onClick={timeState.isRunning ? handleStop : handleStart}
                className="w-32"
              >
                {timeState.isRunning ? <Square className="mr-2" /> : <Play className="mr-2" />}
                {timeState.isRunning ? 'Stop' : 'Start'}
              </Button>
              <Button
                size="lg"
                onClick={handleReset}
                variant="outline"
                className="w-32"
              >
                <RotateCcw className="mr-2" />
                Reset
              </Button>
              <Button
                size="lg"
                onClick={toggleFullscreen}
                variant="ghost"
                className="w-32"
              >
                <Expand className="mr-2" />
                Full
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="fixed inset-0 flex flex-col items-center justify-between bg-background p-8">
          <div className="flex-1 flex items-center justify-center">
            <div className="text-8xl sm:text-[12rem] md:text-[15rem] font-bold tracking-wider font-mono">
              {padNumber(timeState.hours)}:{padNumber(timeState.minutes)}:{padNumber(timeState.seconds)}
            </div>
          </div>
          <div className="w-full flex flex-col items-center relative">
            {churchSettings.logo ? (
              <img
                src={churchSettings.logo}
                alt="Church logo"
                className="w-24 h-24 sm:w-32 sm:h-32 object-contain mb-4"
              />
            ) : (
              <Church className="text-6xl sm:text-7xl text-primary mb-4" />
            )}
            <h2 className="text-2xl sm:text-3xl font-semibold text-primary mb-8">
              {churchSettings.name}
            </h2>
            <Button
              size="lg"
              onClick={toggleFullscreen}
              variant="ghost"
              className="absolute bottom-0 right-0 w-32"
            >
              <Minimize className="mr-2" />
              Exit
            </Button>
          </div>
        </div>
      )}

      {!fullscreen && (
        <div className="mt-auto pt-8 text-center">
          {churchSettings.logo ? (
            <img
              src={churchSettings.logo}
              alt="Church logo"
              className="mx-auto w-24 h-24 sm:w-32 sm:h-32 object-contain mb-4"
            />
          ) : (
            <Church className="mx-auto text-6xl sm:text-7xl text-primary mb-4" />
          )}
          <h2 className="text-2xl sm:text-3xl font-semibold text-primary">
            {churchSettings.name}
          </h2>
        </div>
      )}
    </div>
  );
}