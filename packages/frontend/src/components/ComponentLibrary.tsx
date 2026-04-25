
import React, { useState } from 'react';
import { Search, ChevronDown, ChevronRight, ChevronLeft, Battery, Cpu, Wifi, Eye, Lightbulb, HardDrive, RotateCcw, Settings, Box, Layers, LayoutGrid } from 'lucide-react';
import { ComponentType } from '@ziroeda/shared';

// Design modes
type DesignMode = 'logic' | 'circuit' | '3d';

interface LibraryItem {
  id: string;
  name: string;
  description?: string;
  icon?: React.ReactNode;
  color?: string;
}

interface Category {
  title: string;
  items: LibraryItem[];
  defaultOpen?: boolean;
}

interface ComponentLibraryProps {
  onAddComponent: (type: string) => void;
  isReadOnly?: boolean;
  activeMode?: DesignMode;
  isOpen?: boolean;
  onToggle?: () => void;
}

// Local component images (downloaded/generated)
const getComponentImageUrl = (id: string): string => {
  // Map ID to filename (e.g. wokwi-arduino-uno -> arduino-uno.png)
  const filename = id.replace('wokwi-', '');
  return `/components/${filename}.png`;
};

// Fallback colors for components if image fails to load
const COMPONENT_COLORS: Record<string, string> = {
  'wokwi-arduino-uno': '#00979D',
  'wokwi-arduino-nano': '#00979D',
  'wokwi-arduino-mega': '#00979D',
  'wokwi-esp32-devkit-v1': '#333333',
  'wokwi-nano-rp2040-connect': '#00979D',
  'wokwi-franzininho': '#FFC107',

  // Sensors
  'wokwi-dht22': '#4CAF50',
  'wokwi-dht11': '#4CAF50',
  'wokwi-bme280': '#673AB7',
  'wokwi-hc-sr04': '#9C27B0',
  'wokwi-pir-motion-sensor': '#ECEFF1',
  'wokwi-mpu6050': '#1565C0',
  'wokwi-ds1307': '#33691E',
  'wokwi-gas-sensor': '#4E342E',
  'wokwi-heart-beat-sensor': '#D81B60',
  'wokwi-flame-sensor': '#D32F2F',
  'wokwi-rain-sensor': '#0288D1',
  'wokwi-soil-moisture-sensor': '#5D4037',
  'wokwi-ntc-temperature-sensor': '#009688',
  'wokwi-hx711': '#00695C',
  'wokwi-hall-effect-sensor': '#37474F',
  'wokwi-ir-receiver': '#263238',
  'wokwi-ir-obstacle-sensor': '#263238', // Added
  'wokwi-photoresistor-sensor': '#FF6F00', // Added

  // Inputs
  'wokwi-pushbutton': '#444444',
  'wokwi-pushbutton-6mm': '#444444',
  'wokwi-slide-switch': '#616161',
  'wokwi-dip-switch-8': '#D32F2F',
  'wokwi-potentiometer': '#2196F3',
  'wokwi-slide-potentiometer': '#2196F3',
  'wokwi-membrane-keypad': '#111111',
  'wokwi-ky-040': '#006064', // Rotary Encoder
  'wokwi-rotary-dialer': '#BF360C',
  'wokwi-analog-joystick': '#212121',
  'wokwi-ir-remote': '#212121',
  'wokwi-ttp223': '#D32F2F', // Touch
  'wokwi-tilt-switch': '#455A64', // Added

  // Output/Display
  'wokwi-led': '#FF4444',
  'wokwi-rgb-led': '#FF4444',
  'wokwi-neopixel': '#FF00FF',
  'wokwi-led-ring': '#FF00FF',
  'wokwi-neopixel-matrix': '#FF00FF',
  'wokwi-led-bar-graph': '#FF4444',
  'wokwi-7segment': '#E91E63',
  'wokwi-lcd1602': '#1976D2',
  'wokwi-lcd2004': '#1565C0',
  'wokwi-ssd1306': '#000000',
  'wokwi-ili9341': '#D32F2F', // Red PCB usually

  // Motors/Drivers
  'wokwi-servo': '#FF5722',
  'wokwi-gear-motor': '#FDD835', // Yellow TT motor
  'wokwi-stepper-motor': '#607D8B',
  'wokwi-biaxial-stepper': '#90A4AE',
  'wokwi-bldc-motor': '#455A64',
  'wokwi-l298n-motor-driver': '#D32F2F',

  // Misc
  'wokwi-buzzer': '#FFC107',
  'wokwi-relay': '#1976D2',
  'wokwi-resistor': '#8B6914',
  'wokwi-capacitor': '#1A237E',
  'wokwi-inductor': '#004D40',
  'wokwi-battery-9v': '#3E2723',
  'wokwi-ceramic-capacitor': '#D35400',
  'wokwi-solar-panel': '#1565C0',
  'wokwi-breadboard': '#F5F5F5',
  'wokwi-ne555': '#212121',
  'wokwi-74hc165': '#333333',
  'wokwi-74hc555': '#333333',
  'wokwi-hc05': '#1A237E',
  'wokwi-microsd-card': '#FFF9C4',
};

// ============ CIRCUIT MODE CATEGORIES ============
// ============ CIRCUIT MODE CATEGORIES ============
const CIRCUIT_CATEGORIES: Category[] = [
  {
    title: 'Microcontrollers',
    defaultOpen: true,
    items: [
      { id: 'wokwi-arduino-uno', name: 'Arduino Uno', description: 'Popular 8-bit board' },
      { id: 'wokwi-arduino-nano', name: 'Arduino Nano', description: 'Compact 8-bit board' },
      { id: 'wokwi-arduino-mega', name: 'Arduino Mega', description: 'Extended I/O board' },
      { id: 'wokwi-esp32-devkit-v1', name: 'ESP32 DevKit V1', description: 'WiFi/BT 32-bit' },
      { id: 'wokwi-nano-rp2040-connect', name: 'Nano RP2040', description: 'RP2040 with WiFi' },
      { id: 'wokwi-franzininho', name: 'Franzininho', description: 'DIY ATtiny85 board' },
    ]
  },
  {
    title: 'Inputs',
    defaultOpen: false,
    items: [
      { id: 'wokwi-pushbutton', name: 'Pushbutton (12mm)', description: 'Momentary switch' },
      { id: 'wokwi-pushbutton-6mm', name: 'Pushbutton (6mm)', description: 'Small button' },
      { id: 'wokwi-slide-switch', name: 'Slide Switch', description: 'SPDT toggle' },
      { id: 'wokwi-dip-switch-8', name: 'DIP Switch 8', description: '8-way switch' },
      { id: 'wokwi-potentiometer', name: 'Potentiometer', description: 'Variable resistor' },
      { id: 'wokwi-slide-potentiometer', name: 'Slide Pot.', description: 'Linear fader' },
      { id: 'wokwi-membrane-keypad', name: 'Keypad 4x4', description: 'Matrix keypad' },
      { id: 'wokwi-ky-040', name: 'Rotary Encoder', description: 'Digital dial' },
      { id: 'wokwi-rotary-dialer', name: 'Rotary Dialer', description: 'Vintage input' },
      { id: 'wokwi-analog-joystick', name: 'Joystick', description: '2-axis analog stick' },
      { id: 'wokwi-ir-remote', name: 'IR Remote', description: 'Infrared sender' },
      { id: 'wokwi-ttp223', name: 'Touch Sensor', description: 'Capacitive touch' },
      { id: 'wokwi-tilt-switch', name: 'Tilt Switch', description: 'Orientation' },
    ]
  },
  {
    title: 'Sensors',
    defaultOpen: false,
    items: [
      { id: 'wokwi-dht22', name: 'DHT22', description: 'Temp & Humidity' },
      { id: 'wokwi-dht11', name: 'DHT11', description: 'Basic T/H' },
      { id: 'wokwi-bme280', name: 'BME280', description: 'T/H/Pressure' },
      { id: 'wokwi-ntc-temperature-sensor', name: 'NTC Thermistor', description: 'Analog Temp' },
      { id: 'wokwi-hc-sr04', name: 'HC-SR04', description: 'Ultrasonic distance' },
      { id: 'wokwi-pir-motion-sensor', name: 'PIR Motion', description: 'Motion detection' },
      { id: 'wokwi-ir-obstacle-sensor', name: 'IR Obstacle', description: 'Proximity' },
      { id: 'wokwi-photoresistor-sensor', name: 'LDR', description: 'Light sensor' },
      { id: 'wokwi-mpu6050', name: 'MPU6050', description: '6-axis IMU' },
      { id: 'wokwi-ds1307', name: 'DS1307 RTC', description: 'Real-time clock' },
      { id: 'wokwi-gas-sensor', name: 'Gas Sensor', description: 'Air quality/Smoke' },
      { id: 'wokwi-sound-sensor', name: 'Sound (Small)', description: 'Microphone' }, // Alias check?
      { id: 'wokwi-big-sound-sensor', name: 'Sound (Big)', description: 'Sensitive Mic' },
      { id: 'wokwi-heart-beat-sensor', name: 'Heart Beat', description: 'Pulse sensor' },
      { id: 'wokwi-flame-sensor', name: 'Flame Sensor', description: 'Fire detection' },
      { id: 'wokwi-rain-sensor', name: 'Rain Sensor', description: 'Water detection' },
      { id: 'wokwi-soil-moisture-sensor', name: 'Soil Moisture', description: 'Earth wetness' },
      { id: 'wokwi-flex-sensor', name: 'Flex Sensor', description: 'Bend sensor' },
      { id: 'wokwi-force-sensor', name: 'Force Sensor', description: 'Pressure sensor' },
      { id: 'wokwi-hall-effect-sensor', name: 'Hall Effect', description: 'Magnetic field' },
      { id: 'wokwi-ir-receiver', name: 'IR Receiver', description: 'Infrared input' },
      { id: 'wokwi-hx711', name: 'HX711 Load Cell', description: 'Weight scale' },
    ]
  },
  {
    title: 'Displays & LEDs',
    defaultOpen: false,
    items: [
      { id: 'wokwi-led', name: 'LED', description: 'Basic LED' },
      { id: 'wokwi-rgb-led', name: 'RGB LED', description: 'Common Anode/Cathode' },
      { id: 'wokwi-neopixel', name: 'NeoPixel', description: 'Smart RGB' },
      { id: 'wokwi-led-ring', name: 'NeoPixel Ring', description: 'Circular RGBs' },
      { id: 'wokwi-neopixel-matrix', name: 'NeoPixel Matrix', description: 'RGB Grid' },
      { id: 'wokwi-led-bar-graph', name: 'LED Bar', description: '10-segment bar' },
      { id: 'wokwi-7segment', name: '7-Segment', description: '1-digit display' },
      { id: 'wokwi-lcd1602', name: 'LCD 16x2', description: 'Character I2C/Parallel' },
      { id: 'wokwi-lcd2004', name: 'LCD 20x4', description: 'Large character' },
      { id: 'wokwi-ssd1306', name: 'OLED 128x64', description: 'I2C Graphic' },
      { id: 'wokwi-ili9341', name: 'TFT ILI9341', description: 'Color SPI Display' },
    ]
  },
  {
    title: 'Motors',
    defaultOpen: false,
    items: [
      { id: 'wokwi-servo', name: 'Servo', description: '180 deg Motor' },
      { id: 'wokwi-gear-motor', name: 'Hobby Gearmotor', description: 'Yellow gearbox' },
      { id: 'wokwi-stepper-motor', name: 'Stepper', description: 'NEMA 17 style' },
      { id: 'wokwi-biaxial-stepper', name: 'Biaxial Stepper', description: '28BYJ-48' },
      { id: 'wokwi-bldc-motor', name: 'BLDC Motor', description: 'Brushless DC' },
      { id: 'wokwi-l298n-motor-driver', name: 'L298N Driver', description: 'Dual H-Bridge' },
    ]
  },
  {
    title: 'Power & Passives',
    defaultOpen: false,
    items: [
      { id: 'wokwi-resistor', name: 'Resistor', description: 'Current limiter' },
      { id: 'wokwi-capacitor', name: 'Electrolytic Capacitor', description: 'Polarized (1uF+)' },
      { id: 'wokwi-ceramic-capacitor', name: 'Ceramic Capacitor', description: 'Non-polarized (nF/pF)' },
      { id: 'wokwi-inductor', name: 'Inductor', description: 'Coil' },
      { id: 'wokwi-battery-9v', name: 'Li-ion Battery 2S', description: '7.4V Power source' },
      { id: 'wokwi-solar-panel', name: 'Solar Panel', description: 'Renewable energy' },
      { id: 'wokwi-breadboard', name: 'Breadboard', description: 'Prototyping' },
    ]
  },
  {
    title: 'Logic & Misc',
    defaultOpen: false,
    items: [
      { id: 'wokwi-buzzer', name: 'Buzzer', description: 'Piezo speaker' },
      { id: 'wokwi-relay', name: 'Relay Module', description: 'Switch' },
      { id: 'wokwi-74hc165', name: '74HC165', description: 'Shift Register' },
      { id: 'wokwi-74hc555', name: '74HC555', description: 'Timer IC' },
      { id: 'wokwi-ne555', name: 'NE555', description: 'DIP Timer' },
      { id: 'wokwi-hc05', name: 'HC-05', description: 'Bluetooth Classic' },
      { id: 'wokwi-microsd-card', name: 'MicroSD Card', description: 'SPI Storage' },
    ]
  }
];

// ============ PLAN/LOGIC MODE CATEGORIES (Functional Blocks) ============
const PLAN_CATEGORIES: Category[] = [
  {
    title: 'Power',
    defaultOpen: true,
    items: [
      { id: 'block-battery', name: 'Battery', description: 'Portable power source', icon: <Battery className="w-4 h-4" />, color: '#eab308' },
      { id: 'block-usb-power', name: 'USB Power', description: '5V from USB', icon: <Battery className="w-4 h-4" />, color: '#eab308' },
      { id: 'block-solar', name: 'Solar Panel', description: 'Solar energy source', icon: <Battery className="w-4 h-4" />, color: '#eab308' },
      { id: 'block-ac-adapter', name: 'AC Adapter', description: 'Wall power supply', icon: <Battery className="w-4 h-4" />, color: '#eab308' },
    ]
  },
  {
    title: 'Sensing',
    defaultOpen: true,
    items: [
      { id: 'block-temperature', name: 'Temperature', description: 'Measure heat/cold', icon: <Eye className="w-4 h-4" />, color: '#22c55e' },
      { id: 'block-humidity', name: 'Humidity', description: 'Measure moisture', icon: <Eye className="w-4 h-4" />, color: '#22c55e' },
      { id: 'block-motion', name: 'Motion', description: 'Detect movement', icon: <Eye className="w-4 h-4" />, color: '#22c55e' },
      { id: 'block-distance', name: 'Distance', description: 'Measure proximity', icon: <Eye className="w-4 h-4" />, color: '#22c55e' },
      { id: 'block-light', name: 'Light', description: 'Measure brightness', icon: <Eye className="w-4 h-4" />, color: '#22c55e' },
      { id: 'block-sound', name: 'Sound', description: 'Detect audio levels', icon: <Eye className="w-4 h-4" />, color: '#22c55e' },
      { id: 'block-gps', name: 'GPS', description: 'Location tracking', icon: <Eye className="w-4 h-4" />, color: '#22c55e' },
    ]
  },
  {
    title: 'Processing',
    defaultOpen: true,
    items: [
      { id: 'block-mcu', name: 'MCU/Controller', description: 'Main processor', icon: <Cpu className="w-4 h-4" />, color: '#3b82f6' },
      { id: 'block-computer', name: 'Computer', description: 'Full computer (RPi, etc)', icon: <Cpu className="w-4 h-4" />, color: '#3b82f6' },
    ]
  },
  {
    title: 'Communication',
    defaultOpen: false,
    items: [
      { id: 'block-wifi', name: 'WiFi', description: 'Wireless internet', icon: <Wifi className="w-4 h-4" />, color: '#a855f7' },
      { id: 'block-bluetooth', name: 'Bluetooth', description: 'Short-range wireless', icon: <Wifi className="w-4 h-4" />, color: '#a855f7' },
      { id: 'block-lora', name: 'LoRa', description: 'Long-range radio', icon: <Wifi className="w-4 h-4" />, color: '#a855f7' },
      { id: 'block-cellular', name: 'Cellular', description: 'Mobile network (4G/5G)', icon: <Wifi className="w-4 h-4" />, color: '#a855f7' },
    ]
  },
  {
    title: 'Output',
    defaultOpen: false,
    items: [
      { id: 'block-display', name: 'Display', description: 'Visual output', icon: <Lightbulb className="w-4 h-4" />, color: '#f97316' },
      { id: 'block-led', name: 'LED/Light', description: 'Light indicators', icon: <Lightbulb className="w-4 h-4" />, color: '#f97316' },
      { id: 'block-buzzer', name: 'Buzzer/Speaker', description: 'Audio output', icon: <Lightbulb className="w-4 h-4" />, color: '#f97316' },
    ]
  },
  {
    title: 'Motor/Actuator',
    defaultOpen: false,
    items: [
      { id: 'block-motor', name: 'Motor', description: 'Rotational movement', icon: <RotateCcw className="w-4 h-4" />, color: '#ef4444' },
      { id: 'block-servo', name: 'Servo', description: 'Precise positioning', icon: <RotateCcw className="w-4 h-4" />, color: '#ef4444' },
      { id: 'block-relay', name: 'Relay', description: 'Switch high power', icon: <RotateCcw className="w-4 h-4" />, color: '#ef4444' },
      { id: 'block-pump', name: 'Pump', description: 'Fluid movement', icon: <RotateCcw className="w-4 h-4" />, color: '#ef4444' },
    ]
  },
  {
    title: 'Storage',
    defaultOpen: false,
    items: [
      { id: 'block-sd-card', name: 'SD Card', description: 'Local storage', icon: <HardDrive className="w-4 h-4" />, color: '#06b6d4' },
      { id: 'block-cloud', name: 'Cloud', description: 'Remote storage', icon: <HardDrive className="w-4 h-4" />, color: '#06b6d4' },
    ]
  },
  {
    title: 'Custom',
    defaultOpen: false,
    items: [
      { id: 'block-custom', name: 'Custom Block', description: 'Define your own', icon: <Settings className="w-4 h-4" />, color: '#6b7280' },
    ]
  }
];

// ============ 3D MODE CATEGORIES (Shapes & Cutouts) ============
const MECHANICAL_CATEGORIES: Category[] = [
  {
    title: 'Basic Shapes',
    defaultOpen: true,
    items: [
      { id: '3d-box', name: 'Box', description: 'Rectangular solid', icon: <Box className="w-4 h-4" />, color: '#3b82f6' },
      { id: '3d-cylinder', name: 'Cylinder', description: 'Round column', icon: <Box className="w-4 h-4" />, color: '#3b82f6' },
      { id: '3d-sphere', name: 'Sphere', description: 'Round ball', icon: <Box className="w-4 h-4" />, color: '#3b82f6' },
    ]
  },
  {
    title: 'Cutouts (Holes)',
    defaultOpen: true,
    items: [
      { id: '3d-box-hole', name: 'Box Cutout', description: 'Rectangular hole', icon: <Box className="w-4 h-4" />, color: '#ef4444' },
      { id: '3d-cylinder-hole', name: 'Cylinder Cutout', description: 'Round hole', icon: <Box className="w-4 h-4" />, color: '#ef4444' },
    ]
  },
  {
    title: 'Enclosure Templates',
    defaultOpen: false,
    items: [
      { id: '3d-enclosure-basic', name: 'Basic Enclosure', description: 'Box with lid', icon: <Layers className="w-4 h-4" />, color: '#8b5cf6' },
      { id: '3d-enclosure-arduino', name: 'Arduino Case', description: 'Fits Arduino Uno', icon: <Layers className="w-4 h-4" />, color: '#8b5cf6' },
      { id: '3d-enclosure-handheld', name: 'Handheld Case', description: 'Ergonomic grip', icon: <Layers className="w-4 h-4" />, color: '#8b5cf6' },
    ]
  },
  {
    title: 'Common Cutouts',
    defaultOpen: false,
    items: [
      { id: '3d-cutout-usb', name: 'USB Port', description: 'USB connector opening', icon: <Box className="w-4 h-4" />, color: '#0ea5e9' },
      { id: '3d-cutout-button', name: 'Button Hole', description: 'Push button access', icon: <Box className="w-4 h-4" />, color: '#0ea5e9' },
      { id: '3d-cutout-vent', name: 'Vent Holes', description: 'Cooling ventilation', icon: <Box className="w-4 h-4" />, color: '#0ea5e9' },
      { id: '3d-cutout-display', name: 'Display Window', description: 'Screen cutout', icon: <Box className="w-4 h-4" />, color: '#0ea5e9' },
    ]
  }
];

// Component thumbnail with fallback to colored placeholder
const ComponentThumbnail: React.FC<{ id: string; name: string; icon?: React.ReactNode; color?: string }> = ({ id, name, icon, color }) => {
  const [imgError, setImgError] = useState(false);

  // For plan/3d mode blocks, use icons
  if (icon && color) {
    return (
      <div
        className="w-8 h-8 rounded flex items-center justify-center text-white"
        style={{ backgroundColor: color }}
      >
        {icon}
      </div>
    );
  }

  // For circuit components, try to load image
  const imgUrl = getComponentImageUrl(id);
  const fallbackColor = COMPONENT_COLORS[id] || '#666';

  if (!imgError) {
    return (
      <img
        src={imgUrl}
        alt={name}
        className="w-8 h-8 object-contain"
        onError={() => setImgError(true)}
      />
    );
  }

  // Fallback: colored square with first letter
  return (
    <div
      className="w-8 h-8 rounded flex items-center justify-center text-white text-xs font-bold"
      style={{ backgroundColor: fallbackColor }}
    >
      {name.charAt(0)}
    </div>
  );
};

const ComponentLibrary: React.FC<ComponentLibraryProps> = ({
  onAddComponent,
  isReadOnly = false,
  activeMode = 'circuit',
  isOpen = true,
  onToggle
}) => {
  const [search, setSearch] = useState('');

  // Get categories based on active mode
  const getCategories = (): Category[] => {
    switch (activeMode) {
      case 'logic':
        return PLAN_CATEGORIES;
      case '3d':
        return MECHANICAL_CATEGORIES;
      case 'circuit':
      default:
        return CIRCUIT_CATEGORIES;
    }
  };

  const CATEGORIES = getCategories();

  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(() => {
    // Initialize with default open states
    const initial: Record<string, boolean> = {};
    CATEGORIES.forEach(cat => {
      initial[cat.title] = cat.defaultOpen ?? false;
    });
    return initial;
  });

  // Reset open categories when mode changes
  React.useEffect(() => {
    const cats = getCategories();
    const initial: Record<string, boolean> = {};
    cats.forEach(cat => {
      initial[cat.title] = cat.defaultOpen ?? false;
    });
    setOpenCategories(initial);
    setSearch('');
  }, [activeMode]);

  const toggleCategory = (title: string) => {
    setOpenCategories(prev => ({ ...prev, [title]: !prev[title] }));
  };

  const filteredCategories = CATEGORIES.map(cat => ({
    ...cat,
    items: cat.items.filter(item =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase())
    )
  })).filter(cat => cat.items.length > 0);

  // When searching, expand all categories
  const isSearching = search.length > 0;

  // Get placeholder text based on mode
  const getPlaceholder = () => {
    switch (activeMode) {
      case 'logic':
        return 'Search blocks...';
      case '3d':
        return 'Search parts...';
      default:
        return 'Search components...';
    }
  };

  return (
    <div className="relative w-full h-full flex">
      {/* Library Content */}
      <div className="w-full h-full bg-[#212121] flex flex-col overflow-hidden border-r border-[#3B3B3B]">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#3B3B3B]">
          <div className="flex items-center gap-2 mb-3">
            <Cpu className="w-4 h-4 text-[#00A6FF]" />
            <span className="text-sm font-semibold text-[#E5E5E5]">Components</span>
          </div>
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#676767]" />
            <input
              type="text"
              placeholder={getPlaceholder()}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#2D2D2D] border border-[#3B3B3B] rounded-lg py-2 pl-9 pr-3 text-sm text-[#E5E5E5] placeholder-[#676767] focus:outline-none focus:border-[#00A6FF]/50 focus:ring-1 focus:ring-[#00A6FF]/20 transition-all"
              disabled={isReadOnly}
            />
          </div>
        </div>

        {/* Library Items List */}
        <div className="flex-1 overflow-y-auto">
          {filteredCategories.map((cat) => {
            const isOpen = isSearching || openCategories[cat.title];

            return (
              <div key={cat.title} className="border-b border-[#3B3B3B]/50">
                {/* Category Header */}
                <button
                  onClick={() => toggleCategory(cat.title)}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-[#2D2D2D] transition-colors"
                >
                  <span className="text-xs font-semibold text-[#949494] uppercase tracking-wider">
                    {cat.title}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#676767] bg-[#2D2D2D] px-1.5 py-0.5 rounded">
                      {cat.items.length}
                    </span>
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#676767]" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#676767]" />
                    )}
                  </div>
                </button>

                {/* Category Items */}
                {isOpen && (
                  <div className="pb-2 px-2">
                    {cat.items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => !isReadOnly && onAddComponent(item.id)}
                        draggable={!isReadOnly}
                        onDragStart={(e) => {
                          if (isReadOnly) {
                            e.preventDefault();
                            return;
                          }
                          e.dataTransfer.setData('componentType', item.id);
                          e.dataTransfer.effectAllowed = 'copy';
                        }}
                        className={`w-full flex items-center gap-3 px-2 py-2 rounded-lg transition-all ${isReadOnly
                          ? 'opacity-50 cursor-not-allowed'
                          : 'hover:bg-[#2D2D2D] cursor-grab active:cursor-grabbing group'
                          }`}
                        disabled={isReadOnly}
                        title={`Click or drag to add ${item.name}`}
                      >
                        {/* Component Image */}
                        <div className="w-10 h-10 rounded-lg bg-[#2D2D2D] border border-[#3B3B3B] flex items-center justify-center overflow-hidden group-hover:border-[#00A6FF]/30 transition-colors">
                          <ComponentThumbnail id={item.id} name={item.name} icon={item.icon} color={item.color} />
                        </div>

                        {/* Text Content */}
                        <div className="flex-1 text-left min-w-0">
                          <div className="text-sm font-medium text-[#E5E5E5] truncate group-hover:text-white transition-colors">
                            {item.name}
                          </div>
                          {item.description && (
                            <div className="text-[11px] text-[#676767] truncate">
                              {item.description}
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {filteredCategories.length === 0 && (
            <div className="p-6 text-center">
              <div className="text-[#949494] text-sm">No items found</div>
              <div className="text-[#676767] text-xs mt-1">Try a different search term</div>
            </div>
          )}
        </div>
      </div>

      {/* (Button removed from here, moving to parent for better layout control) */}
    </div>
  );
};

export default ComponentLibrary;
