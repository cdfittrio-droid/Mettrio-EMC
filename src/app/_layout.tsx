import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useAppTheme } from '@/theme/ThemeContext';

function StackWithTheme() {
  const { colors, mode } = useAppTheme();
  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.card },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Mettrio' }} />
        <Stack.Screen name="study-library/index" options={{ title: 'Study Library' }} />
        <Stack.Screen name="study-library/[id]" options={{ title: 'Document' }} />
        <Stack.Screen name="protocols/index" options={{ title: 'Protocols' }} />
        <Stack.Screen name="protocols/[id]" options={{ title: 'Protocol' }} />
        <Stack.Screen name="drugs/index" options={{ title: 'Drug Formulary' }} />
        <Stack.Screen name="drugs/[id]" options={{ title: 'Medication' }} />
        <Stack.Screen name="osce/index" options={{ title: 'OSCE Stations' }} />
        <Stack.Screen name="osce/[id]" options={{ title: 'Station' }} />
        <Stack.Screen name="scenarios/index" options={{ title: 'Case Simulations' }} />
        <Stack.Screen name="scenarios/[id]" options={{ title: 'Case' }} />
        <Stack.Screen name="ekg/index" options={{ title: 'EKG Rhythms' }} />
        <Stack.Screen name="labs/index" options={{ title: 'Lab Values' }} />
        <Stack.Screen name="calculators/index" options={{ title: 'Calculators' }} />
        <Stack.Screen name="calculators/[id]" options={{ title: 'Calculator' }} />
        <Stack.Screen name="memory-aids/index" options={{ title: 'Memory Aids' }} />
        <Stack.Screen name="technical-rescue/index" options={{ title: 'Technical Rescue' }} />
        <Stack.Screen name="paediatrics/index" options={{ title: 'Paediatrics' }} />
        <Stack.Screen name="flashcards/index" options={{ title: 'Flashcards' }} />
        <Stack.Screen name="quiz/index" options={{ title: 'Quiz' }} />
        <Stack.Screen name="review/index" options={{ title: 'Daily Review' }} />
        <Stack.Screen name="sequencing/index" options={{ title: 'Protocol Sequencing' }} />
        <Stack.Screen name="achievements/index" options={{ title: 'Achievements' }} />
        <Stack.Screen name="brain-games/index" options={{ title: 'Brain Games' }} />
        <Stack.Screen name="brain-games/word-search" options={{ title: 'Word Search' }} />
        <Stack.Screen name="brain-games/match" options={{ title: 'Memory Match' }} />
        <Stack.Screen name="brain-games/crossword" options={{ title: 'Crossword' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StackWithTheme />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
