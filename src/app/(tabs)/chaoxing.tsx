import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { ChaoxingView } from '@/features/chaoxing/ChaoxingView';
import { useEdu } from '@/features/edu/EduProvider';

export default function ChaoxingScreen() {
  const {
    chaoxingPhone,
    chaoxingData,
    chaoxingSyncing,
    chaoxingMessage,
    isMock,
    syncChaoxing,
    notifyChaoxingScreenActive,
  } = useEdu();

  useFocusEffect(
    useCallback(() => {
      if (chaoxingPhone) {
        notifyChaoxingScreenActive();
      }
    }, [chaoxingPhone, notifyChaoxingScreenActive]),
  );

  return (
    <ChaoxingView
      chaoxingPhone={chaoxingPhone}
      data={chaoxingData}
      syncing={chaoxingSyncing}
      message={chaoxingMessage}
      isMock={isMock}
      onRefresh={() => {
        void syncChaoxing(true);
      }}
    />
  );
}
