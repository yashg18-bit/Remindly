import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { listResources, toggleFavorite } from '../api/resources';
import { colors, radius, spacing } from '../theme';
import type { ResourceItem } from '../types/models';

type Filter = 'all' | 'favorites' | 'archived';

export function ResourcesScreen() {
  const [filter, setFilter] = useState<Filter>('all');
  const [items, setItems] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (showRefresh = false) => {
    setError(null);
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await listResources({
        favorite: filter === 'favorites' ? true : undefined,
        archived: filter === 'archived' ? true : false,
      });
      setItems(res.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load resources');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleFavorite(id: number) {
    try {
      const updated = await toggleFavorite(id);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    } catch {
      // ignore transient error; user can retry via refresh
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        {(['all', 'favorites', 'archived'] as Filter[]).map((key) => (
          <TouchableOpacity
            key={key}
            style={[styles.chip, filter === key && styles.chipActive]}
            onPress={() => setFilter(key)}
          >
            <Text style={[styles.chipText, filter === key && styles.chipTextActive]}>
              {key[0].toUpperCase() + key.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>No saved resources yet.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.title} numberOfLines={1}>
                  {item.title}
                </Text>
                <TouchableOpacity onPress={() => handleFavorite(item.id)}>
                  <Text style={styles.star}>{item.favorite ? '★' : '☆'}</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.meta}>
                {item.type} · {item.priority} · {item.status}
              </Text>
              {item.deadline && (
                <Text style={styles.deadline}>
                  Due {new Date(item.deadline).toLocaleDateString()}
                </Text>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.bg,
  },
  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#fff',
  },
  loader: {
    marginTop: spacing.xl,
  },
  empty: {
    textAlign: 'center',
    color: colors.muted,
    marginTop: spacing.xl,
  },
  error: {
    color: colors.danger,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginRight: spacing.sm,
  },
  star: {
    fontSize: 20,
    color: colors.star,
  },
  meta: {
    fontSize: 12,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  deadline: {
    fontSize: 12,
    color: colors.warning,
    marginTop: spacing.xs,
    fontWeight: '500',
  },
});
