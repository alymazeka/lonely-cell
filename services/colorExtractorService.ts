// A simple client-side color extraction utility using the canvas API.

interface Color {
  r: number;
  g: number;
  b: number;
}

interface ThemeColors {
  parchment: string;
  secondaryBg: string;
  subtleBg: string;
  primaryText: string;
  secondaryText: string;
  placeholderText: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentSoftHover: string;
  border: string;
  buttonText: string;
  shadow: string;
}

interface ColorPalette {
    light: ThemeColors;
    dark: ThemeColors;
}


// Helper to calculate color brightness (0-255)
const getBrightness = (c: Color): number => (c.r * 299 + c.g * 587 + c.b * 114) / 1000;

// Helper to convert RGB to Hex
const rgbToHex = (c: Color): string => {
  return "#" + ((1 << 24) + (c.r << 16) + (c.g << 8) + c.b).toString(16).slice(1);
};

// Helper to adjust color brightness
const shadeColor = (color: string, percent: number): string => {
    let R = parseInt(color.substring(1, 3), 16);
    let G = parseInt(color.substring(3, 5), 16);
    let B = parseInt(color.substring(5, 7), 16);

    R = parseInt(String(R * (100 + percent) / 100));
    G = parseInt(String(G * (100 + percent) / 100));
    B = parseInt(String(B * (100 + percent) / 100));

    R = (R < 255) ? R : 255;  
    G = (G < 255) ? G : 255;  
    B = (B < 255) ? B : 255;  

    const RR = ((R.toString(16).length === 1) ? "0" + R.toString(16) : R.toString(16));
    const GG = ((G.toString(16).length === 1) ? "0" + G.toString(16) : G.toString(16));
    const BB = ((B.toString(16).length === 1) ? "0" + B.toString(16) : B.toString(16));

    return "#" + RR + GG + BB;
};

const getButtonTextColor = (hex: string): string => {
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return getBrightness({r, g, b}) > 128 ? '#000000' : '#FFFFFF';
}


export const extractColorsFromImage = (file: File): Promise<ColorPalette> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) {
          return reject(new Error('Could not get canvas context'));
        }

        const maxDim = 100; // Analyze a smaller version for performance
        const scale = Math.min(maxDim / img.width, maxDim / img.height);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        context.drawImage(img, 0, 0, canvas.width, canvas.height);

        const imageData = context.getImageData(0, 0, canvas.width, canvas.height).data;
        const colorCounts: { [key: string]: number } = {};
        let dominantColor: Color = { r: 251, g: 248, b: 240 }; // Default parchment
        let maxCount = 0;

        for (let i = 0; i < imageData.length; i += 4) {
          const r = imageData[i];
          const g = imageData[i+1];
          const b = imageData[i+2];
          const key = `${r},${g},${b}`;
          colorCounts[key] = (colorCounts[key] || 0) + 1;

          if (colorCounts[key] > maxCount) {
            maxCount = colorCounts[key];
            dominantColor = { r, g, b };
          }
        }
        
        const dominantHex = rgbToHex(dominantColor);
        const isDominantDark = getBrightness(dominantColor) < 128;

        // Generate light theme
        const lightAccent = isDominantDark ? shadeColor(dominantHex, 50) : shadeColor(dominantHex, -30);
        const lightParchment = shadeColor(lightAccent, 80);

        const lightPalette: ThemeColors = {
            parchment: lightParchment,
            secondaryBg: `${shadeColor(lightAccent, 70)}80`,
            subtleBg: `${lightAccent}1A`,
            primaryText: shadeColor(lightAccent, -80),
            secondaryText: `${shadeColor(lightAccent, -70)}B3`,
            placeholderText: `${shadeColor(lightAccent, -70)}80`,
            accent: lightAccent,
            accentHover: shadeColor(lightAccent, -10),
            accentSoft: `${lightAccent}33`,
            accentSoftHover: `${lightAccent}1A`,
            border: `${lightAccent}33`,
            buttonText: getButtonTextColor(lightAccent),
            shadow: `${lightAccent}33`,
        };
        
        // Generate dark theme
        const darkAccent = isDominantDark ? shadeColor(dominantHex, 60) : shadeColor(dominantHex, 30);
        const darkParchment = shadeColor(darkAccent, -85);

         const darkPalette: ThemeColors = {
            parchment: darkParchment,
            secondaryBg: `${shadeColor(darkAccent, -80)}80`,
            subtleBg: `${darkAccent}1A`,
            primaryText: shadeColor(darkAccent, 80),
            secondaryText: `${shadeColor(darkAccent, 70)}B3`,
            placeholderText: `${shadeColor(darkAccent, 70)}80`,
            accent: darkAccent,
            accentHover: shadeColor(darkAccent, -10),
            accentSoft: `${darkAccent}33`,
            accentSoftHover: `${darkAccent}1A`,
            border: `${darkAccent}33`,
            buttonText: getButtonTextColor(darkAccent),
            shadow: `#00000033`,
        };
        
        resolve({ light: lightPalette, dark: darkPalette });
      };
      img.onerror = reject;
      img.src = event.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};