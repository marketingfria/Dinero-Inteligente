import React, { useEffect, useMemo, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

type Movement = { id: string; title: string; category: string; amount: number; kind: 'income' | 'expense'; date: string };
type Tab = 'Inicio' | 'Movimientos' | 'Cuentas' | 'Negocios' | 'Más';

const C = { bg: '#F4F2ED', ink: '#202438', violet: '#7957F5', lime: '#B8E84B', coral: '#FF786E', muted: '#77798A', white: '#FFFFFF', line: '#E7E4DE' };
const money = (n: number) => '$ ' + Math.round(n).toLocaleString('es-CO');
const initialMovements: Movement[] = [
  { id: 'demo-1', title: 'Venta de ejemplo', category: 'Ventas', amount: 450000, kind: 'income', date: 'Ejemplo' },
  { id: 'demo-2', title: 'Compra de ejemplo', category: 'Inventario', amount: 125000, kind: 'expense', date: 'Ejemplo' }
];

export default function App() {
  const [tab, setTab] = useState<Tab>('Inicio');
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('General');
  const [kind, setKind] = useState<'income' | 'expense'>('expense');

  useEffect(() => {
    AsyncStorage.getItem('di_movements')
      .then(value => setMovements(value ? JSON.parse(value) as Movement[] : initialMovements))
      .catch(() => setMovements(initialMovements))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem('di_movements', JSON.stringify(movements)).catch(() => Alert.alert('Aviso', 'No se pudo guardar localmente este cambio.'));
  }, [movements, loaded]);

  const income = useMemo(() => movements.filter(m => m.kind === 'income').reduce((sum, m) => sum + m.amount, 0), [movements]);
  const expenses = useMemo(() => movements.filter(m => m.kind === 'expense').reduce((sum, m) => sum + m.amount, 0), [movements]);

  const addMovement = () => {
    const value = Number(amount.replace(/[^0-9]/g, ''));
    if (!title.trim() || !Number.isSafeInteger(value) || value <= 0) {
      Alert.alert('Datos incompletos', 'Escribe un concepto y un valor entero mayor que cero.');
      return;
    }
    setMovements(current => [{ id: Date.now().toString(), title: title.trim(), category: category.trim() || 'General', amount: value, kind, date: new Date().toLocaleDateString('es-CO') }, ...current]);
    setTitle(''); setAmount(''); setCategory('General'); setForm(false); setTab('Movimientos');
  };

  const MovementRow = ({ item }: { item: Movement }) => (
    <View style={styles.movement}>
      <View style={[styles.movementIcon, { backgroundColor: item.kind === 'income' ? '#EEF7D9' : '#FFE8E5' }]}>
        <Text style={{ fontSize: 18 }}>{item.kind === 'income' ? '↙' : '↗'}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.movementTitle}>{item.title}</Text>
        <Text style={styles.muted}>{item.category} · {item.date}</Text>
      </View>
      <Text style={[styles.movementAmount, { color: item.kind === 'income' ? '#56851B' : C.ink }]}>
        {item.kind === 'income' ? '+' : '−'}{money(item.amount)}
      </Text>
    </View>
  );

  const Placeholder = ({ heading, description, icon }: { heading: string; description: string; icon: string }) => (
    <View style={styles.empty}>
      <Text style={{ fontSize: 42 }}>{icon}</Text>
      <Text style={styles.sectionTitle}>{heading}</Text>
      <Text style={styles.centerMuted}>{description}</Text>
      <Text style={styles.note}>Módulo planificado para una siguiente etapa.</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View><Text style={styles.eyebrow}>DINERO INTELIGENTE</Text><Text style={styles.heading}>{tab}</Text></View>
        <View style={styles.avatar}><Text style={{ fontWeight: '900', color: C.ink }}>DI</Text></View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {tab === 'Inicio' && <>
          <View style={styles.balanceCard}>
            <Text style={styles.cardLabel}>BALANCE NETO REGISTRADO</Text>
            <Text style={styles.balance}>{money(income - expenses)}</Text>
            <View style={styles.balanceFooter}>
              <Text style={styles.balanceCaption}>COP · Sin decimales</Text>
              <Text style={styles.status}>● Datos locales</Text>
            </View>
          </View>
          <View style={styles.metrics}>
            <View style={styles.metric}><Text style={styles.metricLabel}>Ingresos</Text><Text style={[styles.metricValue, { color: '#719C24' }]}>{money(income)}</Text></View>
            <View style={styles.metric}><Text style={styles.metricLabel}>Gastos</Text><Text style={[styles.metricValue, { color: C.coral }]}>{money(expenses)}</Text></View>
          </View>
          <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Movimientos recientes</Text><TouchableOpacity onPress={() => setTab('Movimientos')}><Text style={styles.link}>Ver todos</Text></TouchableOpacity></View>
          {movements.slice(0, 5).map(item => <MovementRow key={item.id} item={item} />)}
        </>}
        {tab === 'Movimientos' && (movements.length ? movements.map(item => <MovementRow key={item.id} item={item} />) : <Placeholder heading="Sin movimientos" description="Registra tu primer ingreso o gasto." icon="🧾" />)}
        {tab === 'Cuentas' && <Placeholder heading="Tus cuentas" description="Organiza efectivo, bancos y billeteras en un solo lugar." icon="🏦" />}
        {tab === 'Negocios' && <Placeholder heading="Tus negocios" description="Administra ventas, compras, inventario y resultados por negocio." icon="🏪" />}
        {tab === 'Más' && <Placeholder heading="Más herramientas" description="Presupuestos, metas, estadísticas, informes y usuarios autorizados." icon="✨" />}
      </ScrollView>

      {form && <View style={styles.overlay}><View style={styles.form}>
        <View style={styles.formHeader}><Text style={styles.sectionTitle}>Nuevo movimiento</Text><TouchableOpacity onPress={() => setForm(false)}><Text style={styles.close}>✕</Text></TouchableOpacity></View>
        <View style={styles.toggleRow}>
          <TouchableOpacity style={[styles.toggle, kind === 'expense' && styles.expenseActive]} onPress={() => setKind('expense')}><Text style={styles.toggleText}>Gasto</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.toggle, kind === 'income' && styles.incomeActive]} onPress={() => setKind('income')}><Text style={styles.toggleText}>Ingreso</Text></TouchableOpacity>
        </View>
        <Text style={styles.fieldLabel}>Concepto</Text><TextInput value={title} onChangeText={setTitle} placeholder="Ej. Compra de materiales" style={styles.input} />
        <Text style={styles.fieldLabel}>Valor en pesos colombianos</Text><TextInput value={amount} onChangeText={setAmount} keyboardType="number-pad" placeholder="Ej. 85000" style={styles.input} />
        <Text style={styles.fieldLabel}>Categoría</Text><TextInput value={category} onChangeText={setCategory} placeholder="General" style={styles.input} />
        <TouchableOpacity style={styles.saveButton} onPress={addMovement}><Text style={styles.saveText}>Guardar movimiento</Text></TouchableOpacity>
      </View></View>}

      <TouchableOpacity style={styles.fab} onPress={() => setForm(true)}><Text style={styles.fabText}>＋</Text></TouchableOpacity>
      <View style={styles.nav}>
        {(['Inicio', 'Movimientos', 'Cuentas', 'Negocios', 'Más'] as Tab[]).map((name, index) => (
          <TouchableOpacity key={name} style={styles.navItem} onPress={() => setTab(name)}>
            <Text style={[styles.navIcon, { color: tab === name ? C.violet : C.muted }]}>{['⌂', '⇄', '▣', '▤', '•••'][index]}</Text>
            <Text style={[styles.navText, { color: tab === name ? C.violet : C.muted, fontWeight: tab === name ? '900' : '600' }]}>{name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { fontSize: 10, letterSpacing: 1.6, fontWeight: '900', color: C.violet },
  heading: { fontSize: 27, fontWeight: '900', color: C.ink, marginTop: 3 },
  avatar: { width: 42, height: 42, borderRadius: 15, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 20, paddingBottom: 115 },
  balanceCard: { backgroundColor: C.ink, borderRadius: 25, padding: 22, marginTop: 6 },
  cardLabel: { fontSize: 10, letterSpacing: 1.2, color: '#C7C8D1', fontWeight: '800' },
  balance: { fontSize: 34, fontWeight: '900', color: '#FFFFFF', marginTop: 12 },
  balanceFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 17 },
  balanceCaption: { color: '#C7C8D1', fontSize: 12 },
  status: { color: C.lime, fontSize: 10, fontWeight: '800' },
  metrics: { flexDirection: 'row', gap: 12, marginTop: 14 },
  metric: { flex: 1, backgroundColor: C.white, borderRadius: 18, padding: 15 },
  metricLabel: { color: C.muted, fontSize: 12, fontWeight: '700' },
  metricValue: { fontSize: 17, fontWeight: '900', marginTop: 9 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, marginBottom: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: C.ink },
  link: { color: C.violet, fontWeight: '800', fontSize: 12 },
  movement: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 17, padding: 12, marginTop: 9, gap: 11 },
  movementIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  movementTitle: { fontSize: 13, fontWeight: '800', color: C.ink },
  muted: { fontSize: 11, color: C.muted, marginTop: 4 },
  movementAmount: { fontSize: 12, fontWeight: '900' },
  empty: { alignItems: 'center', paddingTop: 65, paddingHorizontal: 25 },
  centerMuted: { textAlign: 'center', color: C.muted, lineHeight: 21, marginTop: 10 },
  note: { fontSize: 11, color: C.violet, fontWeight: '700', marginTop: 16 },
  nav: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: C.white, borderTopWidth: 1, borderColor: C.line, flexDirection: 'row', paddingTop: 10, paddingBottom: 16 },
  navItem: { flex: 1, alignItems: 'center', gap: 3 },
  navIcon: { fontSize: 21, fontWeight: '900' },
  navText: { fontSize: 9 },
  fab: { position: 'absolute', bottom: 74, right: 22, width: 56, height: 56, borderRadius: 20, backgroundColor: C.violet, alignItems: 'center', justifyContent: 'center', elevation: 5 },
  fabText: { color: '#FFFFFF', fontSize: 31, marginTop: -3 },
  overlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(20,22,35,.45)', justifyContent: 'flex-end' },
  form: { backgroundColor: C.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 22, paddingBottom: 30 },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  close: { fontSize: 20, color: C.muted },
  toggleRow: { flexDirection: 'row', gap: 9, marginBottom: 18 },
  toggle: { flex: 1, padding: 13, borderRadius: 13, backgroundColor: '#E8E6E0', alignItems: 'center' },
  expenseActive: { backgroundColor: C.coral },
  incomeActive: { backgroundColor: C.violet },
  toggleText: { color: C.ink, fontWeight: '900' },
  fieldLabel: { fontSize: 11, fontWeight: '800', color: C.ink, marginBottom: 6, marginTop: 8 },
  input: { backgroundColor: C.white, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 12, fontSize: 14, color: C.ink },
  saveButton: { backgroundColor: C.violet, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 20 },
  saveText: { color: '#FFFFFF', fontWeight: '900' }
});
