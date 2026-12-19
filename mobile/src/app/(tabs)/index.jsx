import { useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, TextInput, View } from 'react-native'
import { fetchServices } from '../../api.js'
import ChipRow from '../../components/ChipRow.jsx'
import ExerciseCard from '../../components/ExerciseCard.jsx'
import { EmptyState, ErrorState, Loading, OfflineBanner } from '../../components/StateViews.jsx'
import { useDebounce } from '../../hooks/useDebounce.js'
import { useExerciseList } from '../../hooks/useExerciseList.js'
import { useFetch } from '../../hooks/useFetch.js'
import { colors, TOUCH_SIZE } from '../../theme.js'

const DIFFICULTIES = [
  { value: '', label: 'Любая сложность' },
  { value: 'beginner', label: 'Начальный' },
  { value: 'intermediate', label: 'Средний' },
  { value: 'advanced', label: 'Продвинутый' },
]

export default function CatalogScreen() {
  const [search, setSearch] = useState('')
  const [service, setService] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const debouncedSearch = useDebounce(search.trim(), 400)
  const services = useFetch(fetchServices, 'services')
  const list = useExerciseList({ search: debouncedSearch, service, difficulty, ordering: 'name' })

  const serviceOptions = [
    { value: '', label: 'Все услуги' },
    ...(services.data ?? []).map((item) => ({ value: item.slug, label: item.name })),
  ]

  function resetFilters() {
    setSearch('')
    setService('')
    setDifficulty('')
  }

  return (
    <View style={styles.screen}>
      {list.offline ? <OfflineBanner /> : null}
      <TextInput
        style={styles.search}
        value={search}
        onChangeText={setSearch}
        placeholder="Поиск упражнения"
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCorrect={false}
        accessibilityLabel="Поиск упражнения"
        testID="catalog-search"
      />
      <ChipRow options={serviceOptions} value={service} onChange={setService} />
      <ChipRow options={DIFFICULTIES} value={difficulty} onChange={setDifficulty} />

      {list.isLoading ? (
        <Loading />
      ) : list.error ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : (
        <FlatList
          data={list.items}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <ExerciseCard exercise={item} />}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.refresh} tintColor={colors.primary} />}
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <EmptyState text="Ничего не найдено. Измените запрос или фильтры." actionTitle="Сбросить" onAction={resetFilters} />
          }
          ListFooterComponent={list.loadingMore ? <ActivityIndicator style={styles.footer} color={colors.primary} /> : null}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  search: {
    minHeight: TOUCH_SIZE,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    fontSize: 16,
    color: colors.text,
  },
  content: { padding: 16, gap: 10, flexGrow: 1 },
  footer: { paddingVertical: 16 },
})
