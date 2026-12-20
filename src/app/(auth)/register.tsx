import React from 'react';
import { UnifiedAuthScreen } from '@/features/auth/components/UnifiedAuthScreen';

export default function RegisterScreen() {
  return <UnifiedAuthScreen initialMode="register" playIntroSplash={false} />;
}
