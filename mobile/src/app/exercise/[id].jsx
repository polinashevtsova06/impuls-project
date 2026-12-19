import { Image } from 'expo-image'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { fetchExercise } from '../../api.js'
import BottomBar from '../../components/BottomBar.jsx'
import Button from '../../components/Button.jsx'
import { ErrorState, Loading } from '../../components/StateViews.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { colors } from '../../theme.js'

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const { data: exercise, error, isLoading, reload } = useFetch(() => fetchExercise(id), String(id))

  if (error) {
    return (
      <View style={styles.screen}>
        <ErrorState
          error={error.status === 404 ? new Error('Такого упражнения нет или оно скрыто.') : error}
          onRetry={error.status === 404 ? () => router.back() : reload}
        />
      </View>
    )
  }
  if (isLoading) {
    return <Loading />
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        {exercise.image ? (
          <Image source={{ uri: exercise.image }} style={styles.image} contentFit="cover" />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Text style={styles.muted}>Нет фото</Text>
          </View>
        )}
        <Text style={styles.title}>{exercise.name}</Text>
        <View style={styles.facts}>
          <Fact label="Услуга" value={exercise.service_name} />
          <Fact label="Группа мышц" value={exercise.muscle_group_display} />
          <Fact label="Сложность" value={exercise.difficulty_display} />
          <Fact label="Длительность" value={`${exercise.duration_min} мин`} />
        </View>
        <Text style={styles.description}>{exercise.description || 'Описание появится позже.'}</Text>
      </ScrollView>
      <BottomBar>
        <Button
          title="Выбрать занятие"
          onPress={() => router.navigate({ pathname: '/schedule', params: { service: exercise.service_slug } })}
        />
      </BottomBar>
    </View>
  )
}

function Fact({ label, value }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14 },
  image: { width: '100%', height: 220, borderRadius: 12, backgroundColor: '#d9d9d9' },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  facts: { gap: 8, padding: 12, borderRadius: 12, backgroundColor: colors.card },
  fact: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  muted: { fontSize: 14, color: colors.muted },
  factValue: { flexShrink: 1, fontSize: 15, fontWeight: '600', color: colors.text, textAlign: 'right' },
  description: { fontSize: 16, lineHeight: 22, color: colors.text },
})
