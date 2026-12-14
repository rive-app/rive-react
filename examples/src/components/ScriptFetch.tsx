import React from 'react';
import { useRive, RuntimeLoader } from '@rive-app/react-webgl2';

/**
 * Script fetch() — an AnimaScript script inside the .riv requests
 * https://api.open-meteo.com (free, no API key) and animates the next 24
 * hours of London temperatures as a bar chart.
 *
 * Scripts can't reach the network until the page opts in. Call
 * setScriptFetch once, before any Rive instance loads. webgl2/webgpu builds
 * only (Storybook here always renders webgl2).
 */
RuntimeLoader.setScriptFetch({ allowedHosts: ['api.open-meteo.com'] });

const ScriptFetch = () => {
  const { RiveComponent } = useRive({
    src: 'weather_fetch_chart.riv',
    autoplay: true,
  });

  return (
    <div style={styles.page}>
      <h1 style={styles.h1}>Script fetch()</h1>
      <p style={styles.intro}>
        The script in this .riv fetches hourly temperatures for London from
        Open-Meteo and animates them. Grey bars mean the request is in flight;
        red means it failed. The page allows it with{' '}
        <code>
          RuntimeLoader.setScriptFetch({'{'} allowedHosts: [&apos;api.open-meteo.com&apos;] {'}'})
        </code>
        .
      </p>
      <div style={styles.canvas}>
        <RiveComponent />
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    background: '#16181D',
    color: '#e0e0e0',
    fontFamily: 'system-ui, sans-serif',
    minHeight: '100vh',
    boxSizing: 'border-box',
    padding: 24,
  },
  h1: { margin: '0 0 6px', fontSize: 22, fontWeight: 600 },
  intro: {
    color: '#999',
    fontSize: 14,
    lineHeight: 1.6,
    margin: '0 0 20px',
    maxWidth: 720,
  },
  canvas: { width: 'min(100%, 960px)', aspectRatio: '16 / 9' },
};

export default ScriptFetch;
