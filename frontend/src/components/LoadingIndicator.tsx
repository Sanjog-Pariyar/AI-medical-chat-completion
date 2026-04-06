'use client';

import React from 'react';

interface LoadingIndicatorProps {
  isLoading: boolean;
}

export function LoadingIndicator({ isLoading }: LoadingIndicatorProps) {
  if (!isLoading) return null;

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'flex-start',
        marginBottom: '1rem',
      }}
    >
      <div
        style={{
          padding: '0.75rem 1rem',
          borderRadius: '1rem',
          backgroundColor: '#374151',
          color: '#9ca3af',
        }}
      >
        <span style={styles.dot}>.</span>
        <span style={{ ...styles.dot, animationDelay: '0.2s' }}>.</span>
        <span style={{ ...styles.dot, animationDelay: '0.4s' }}>.</span>
      </div>
    </div>
  );
}

const styles = {
  dot: {
    animation: 'blink 1.4s infinite both',
  },
};
