import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native'
import { fetchServices, fetchSessionMonths, fetchSessions } from '../../api.js'
import ChipRow from '../../components/ChipRow.jsx'
import SessionCard from '../../components/SessionCard.jsx'
import { EmptyState, ErrorState, Loading } from '../../components/StateViews.jsx'
import { useCart } from '../../context/CartContext.js'
import { useFetch } from '../../hooks/useFetch.js'
import { colors } from '../../theme.js'
import { formatDay } from '../../utils/format.js'
import { groupByDay } from '../../utils/schedule.js'

const DIFFICULTIES = [
  { value: '', label: 'Любая сложность' },
  { value: 'beginner', label: 'Начальный' },
  { value: 'intermediate', label: 'Средний' },
  { value: 'advanced', label: 'Продвинутый' },
]

export default function ScheduleScreen() {
  const params = useLocalSearchParams()
  const initialService = Array.isArray(params.service) ? params.service[0] : params.service
  // фильтр по услуге, выбранный пользователем; пока не выбран, берется из параметра экрана
  const [chosenService, setChosenService] = useState(null)
  const service = chosenService ?? initialService ?? ''
  const [difficulty, setDifficulty] = useState('')
  const [monthChoice, setMonthChoice] = useState('')
  const { has, addSession, removeSession } = useCart()

  const services = useFetch(fetchServices, 'services')
  const filterKey = `${service}|${difficulty}`
  const months = useFetch(() => fetchSessionMonths({ service, difficulty }), filterKey)
  const monthList = months.data ?? []
  const month = monthList.some((item) => item.value === monthChoice) ? monthChoice : (monthList[0]?.value ?? '')
  const sessions = useFetch(
    () => (month ? fetchSessions({ service, difficulty, month }) : Promise.resolve([])),
    `${filterKey}|${month}|${months.isLoading}`,
  )

  const sections = groupByDay(sessions.data ?? []).map((day) => ({
    key: day.key,
    title: formatDay(day.data[0].starts_at),
    data: day.data,
  }))

  const serviceOptions = [
    { value: '', label: 'Все услуги' },
    ...(services.data ?? []).map((item) => ({ value: item.slug, label: item.name })),
  ]
  const monthOptions = monthList.map((item) => ({ value: item.value, label: item.label }))
  const error = months.error ?? sessions.error
  const refreshing = months.isRefreshing || sessions.isRefreshing

  function reload() {
    months.reload()
    sessions.reload()
  }

  return (
    <View style={styles.screen}>
      <ChipRow options={serviceOptions} value={service} onChange={setChosenService} />
      {monthOptions.length > 0 ? <ChipRow options={monthOptions} value={month} onChange={setMonthChoice} /> : null}
      <ChipRow options={DIFFICULTIES} value={difficulty} onChange={setDifficulty} />

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : months.isLoading || sessions.isLoading ? (
        <Loading />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <SessionCard session={item} inCart={has(item.id)} onAdd={addSession} onRemove={removeSession} />
          )}
          renderSectionHeader={({ section }) => (
            <View style={styles.header}>
              <Text style={styles.headerText}>{section.title}</Text>
            </View>
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.primary} />}
          ListEmptyComponent={<EmptyState text="Подходящих занятий не найдено. Измените фильтры." />}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, flexGrow: 1 },
  header: { paddingTop: 14, paddingBottom: 8 },
  headerText: { fontSize: 18, fontWeight: '700', color: colors.text },
  separator: { height: 10 },
})
