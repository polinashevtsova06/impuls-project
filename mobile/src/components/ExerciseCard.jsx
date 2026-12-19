import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme.js'

function ExerciseCard({ exercise }) {
  const router = useRouter()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={exercise.name}
      onPress={() => router.push(`/exercise/${exercise.id}`)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {exercise.image ? (
        <Image source={{ uri: exercise.image }} style={styles.image} contentFit="cover" />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>Нет фото</Text>
        </View>
      )}
      <View style={styles.body}>
        <Text style={styles.title}>{exercise.name}</Text>
        <Text style={styles.muted}>{exercise.service_name}</Text>
        <View style={styles.tags}>
          <Text style={styles.tag}>{exercise.muscle_group_display}</Text>
          <Text style={styles.tag}>{exercise.difficulty_display}</Text>
          <Text style={[styles.tag, styles.tagAccent]}>{exercise.duration_min} мин</Text>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, padding: 10, borderRadius: 12, backgroundColor: colors.card },
  pressed: { opacity: 0.85 },
  image: { width: 92, height: 92, borderRadius: 10, backgroundColor: '#d9d9d9' },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderText: { fontSize: 12, color: colors.muted },
  body: { flex: 1, gap: 4 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  tag: {
    fontSize: 12,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  tagAccent: { backgroundColor: colors.primary, borderColor: colors.primary },
})

export default ExerciseCard
