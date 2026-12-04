import React, { useEffect, useMemo, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

type Movement = { id: string; title: string; category: string; amount: number; kind: 'income' | 'expense'; date: string };
type Tab = 'Inicio' | 'Movimientos' | 'Cuentas' | 'Negocios' | 'Más';
type Filter = 'Todos' | 'Ingresos' | 'Gastos';
const C = { bg:'#F4F2ED', ink:'#202438', violet:'#7957F5', lime:'#B8E84B', coral:'#FF786E', muted:'#77798A', white:'#FFFFFF', line:'#E7E4DE' };
const money = (n:number) => '$ ' + Math.round(n).toLocaleString('es-CO');
const categories = ['General','Alimentación','Transporte','Vivienda','Salud','Compras','Ventas','Inventario','Servicios','Otros'];
const demo: Movement[] = [
  {id:'demo-1',title:'Venta de ejemplo',category:'Ventas',amount:450000,kind:'income',date:'Ejemplo'},
  {id:'demo-2',title:'Compra de ejemplo',category:'Inventario',amount:125000,kind:'expense',date:'Ejemplo'}
];

export default function App() {
  const [tab,setTab] = useState<Tab>('Inicio');
  const [movements,setMovements] = useState<Movement[]>([]);
  const [loaded,setLoaded] = useState(false);
  const [form,setForm] = useState(false);
  const [editingId,setEditingId] = useState<string|null>(null);
  const [title,setTitle] = useState('');
  const [amount,setAmount] = useState('');
  const [category,setCategory] = useState('General');
  const [kind,setKind] = useState<'income'|'expense'>('expense');
  const [filter,setFilter] = useState<Filter>('Todos');
  const [categoryFilter,setCategoryFilter] = useState('Todas');
  const [search,setSearch] = useState('');

  useEffect(() => {
    AsyncStorage.getItem('di_movements').then(value => {
      if (value) setMovements(JSON.parse(value) as Movement[]);
      else setMovements(demo);
    }).catch(() => setMovements(demo)).finally(() => setLoaded(true));
  },[]);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem('di_movements',JSON.stringify(movements)).catch(() => Alert.alert('Aviso','No se pudo guardar el cambio en este dispositivo.'));
  },[movements,loaded]);

  const income = useMemo(() => movements.filter(m=>m.kind==='income').reduce((s,m)=>s+m.amount,0),[movements]);
  const expenses = useMemo(() => movements.filter(m=>m.kind==='expense').reduce((s,m)=>s+m.amount,0),[movements]);
  const filtered = useMemo(() => movements.filter(m => {
    const typeOk = filter==='Todos' || (filter==='Ingresos' ? m.kind==='income' : m.kind==='expense');
    const categoryOk = categoryFilter==='Todas' || m.category===categoryFilter;
    const searchOk = (m.title+' '+m.category).toLowerCase().includes(search.trim().toLowerCase());
    return typeOk && categoryOk && searchOk;
  }),[movements,filter,categoryFilter,search]);

  const openNew = () => {
    setEditingId(null); setTitle(''); setAmount(''); setCategory('General'); setKind('expense'); setForm(true);
  };
  const openEdit = (item:Movement) => {
    setEditingId(item.id); setTitle(item.title); setAmount(String(item.amount)); setCategory(item.category); setKind(item.kind); setForm(true);
  };
  const saveMovement = () => {
    const value = Number(amount.replace(/[^0-9]/g,''));
    if (!title.trim() || !Number.isSafeInteger(value) || value<=0) {
      Alert.alert('Datos incompletos','Escribe un concepto y un valor entero mayor que cero.');
      return;
    }
    if (editingId) {
      setMovements(items=>items.map(m=>m.id===editingId?{...m,title:title.trim(),amount:value,category,kind}:m));
    } else {
      setMovements(items=>[{id:Date.now().toString(),title:title.trim(),category,amount:value,kind,date:new Date().toLocaleDateString('es-CO')},...items]);
    }
    setForm(false); setEditingId(null); setTitle(''); setAmount('');
    setTab('Movimientos');
  };
  const removeMovement = (item:Movement) => Alert.alert('Eliminar movimiento', '¿Quieres eliminar "'+item.title+'"? Esta acción no se puede deshacer.',[
    {text:'Cancelar',style:'cancel'},
    {text:'Eliminar',style:'destructive',onPress:()=>setMovements(items=>items.filter(m=>m.id!==item.id))}
  ]);

  const MovementRow = ({item}:{item:Movement}) => (
    <View style={s.movement}>
      <View style={[s.movementIcon,{backgroundColor:item.kind==='income'?'#EEF7D9':'#FFE8E5'}]}><Text style={{fontSize:18}}>{item.kind==='income'?'↙':'↗'}</Text></View>
      <View style={{flex:1}}>
        <Text style={s.movementTitle}>{item.title}</Text>
        <Text style={s.muted}>{item.category} · {item.date}</Text>
      </View>
      <View style={s.amountActions}>
        <Text style={[s.movementAmount,{color:item.kind==='income'?'#56851B':C.ink}]}>{item.kind==='income'?'+':'−'}{money(item.amount)}</Text>
        <View style={s.rowActions}>
          <TouchableOpacity onPress={()=>openEdit(item)} accessibilityLabel="Editar movimiento"><Text style={s.actionText}>Editar</Text></TouchableOpacity>
          <TouchableOpacity onPress={()=>removeMovement(item)} accessibilityLabel="Eliminar movimiento"><Text style={[s.actionText,{color:C.coral}]}>Borrar</Text></TouchableOpacity>
        </View>
      </View>
    </View>
  );
  const Placeholder = ({heading,description,icon}:{heading:string,description:string,icon:string}) => (
    <View style={s.empty}><Text style={{fontSize:42}}>{icon}</Text><Text style={s.sectionTitle}>{heading}</Text><Text style={s.centerMuted}>{description}</Text><Text style={s.note}>Módulo previsto para una siguiente etapa.</Text></View>
  );

  return <SafeAreaView style={s.safe}>
    <StatusBar style="dark"/>
    <View style={s.header}><View><Text style={s.eyebrow}>DINERO INTELIGENTE</Text><Text style={s.heading}>{tab}</Text></View><View style={s.avatar}><Text style={{fontWeight:'900',color:C.ink}}>DI</Text></View></View>
    <ScrollView contentContainerStyle={s.content}>
      {tab==='Inicio' && <>
        <View style={s.balanceCard}><Text style={s.cardLabel}>BALANCE NETO REGISTRADO</Text><Text style={s.balance}>{money(income-expenses)}</Text><View style={s.balanceFooter}><Text style={s.balanceCaption}>COP · Sin decimales</Text><Text style={s.status}>● Datos locales</Text></View></View>
        <View style={s.metrics}><View style={s.metric}><Text style={s.metricLabel}>Ingresos</Text><Text style={[s.metricValue,{color:'#719C24'}]}>{money(income)}</Text></View><View style={s.metric}><Text style={s.metricLabel}>Gastos</Text><Text style={[s.metricValue,{color:C.coral}]}>{money(expenses)}</Text></View></View>
        <View style={s.sectionHead}><Text style={s.sectionTitle}>Movimientos recientes</Text><TouchableOpacity onPress={()=>setTab('Movimientos')}><Text style={s.link}>Ver todos</Text></TouchableOpacity></View>
        {movements.slice(0,4).map(item=><MovementRow key={item.id} item={item}/>)}
      </>}
      {tab==='Movimientos' && <>
        <TextInput value={search} onChangeText={setSearch} placeholder="Buscar concepto o categoría" style={s.search}/>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
          {(['Todos','Ingresos','Gastos'] as Filter[]).map(f=><TouchableOpacity key={f} onPress={()=>setFilter(f)} style={[s.chip,filter===f&&s.chipActive]}><Text style={[s.chipText,filter===f&&s.chipTextActive]}>{f}</Text></TouchableOpacity>)}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
          {['Todas',...categories].map(c=><TouchableOpacity key={c} onPress={()=>setCategoryFilter(c)} style={[s.chip,categoryFilter===c&&s.categoryActive]}><Text style={[s.chipText,categoryFilter===c&&s.chipTextActive]}>{c}</Text></TouchableOpacity>)}
        </ScrollView>
        <Text style={s.results}>{filtered.length} movimiento(s)</Text>
        {filtered.length ? filtered.map(item=><MovementRow key={item.id} item={item}/>) : <Placeholder heading="No hay resultados" description="Prueba con otro filtro o registra un movimiento nuevo." icon="🔎"/>}
      </>}
      {tab==='Cuentas'&&<Placeholder heading="Tus cuentas" description="Organiza efectivo, bancos y billeteras en un solo lugar." icon="🏦"/>}
      {tab==='Negocios'&&<Placeholder heading="Tus negocios" description="Administra ventas, compras, inventario y resultados por negocio." icon="🏪"/>}
      {tab==='Más'&&<Placeholder heading="Más herramientas" description="Presupuestos, metas, estadísticas, informes y usuarios autorizados." icon="✨"/>}
    </ScrollView>

    {form&&<View style={s.overlay}><View style={s.form}>
      <View style={s.formHeader}><Text style={s.sectionTitle}>{editingId?'Editar movimiento':'Nuevo movimiento'}</Text><TouchableOpacity onPress={()=>setForm(false)}><Text style={s.close}>✕</Text></TouchableOpacity></View>
      <View style={s.toggleRow}>
        <TouchableOpacity style={[s.toggle,kind==='expense'&&s.expenseActive]} onPress={()=>setKind('expense')}><Text style={s.toggleText}>Gasto</Text></TouchableOpacity>
        <TouchableOpacity style={[s.toggle,kind==='income'&&s.incomeActive]} onPress={()=>setKind('income')}><Text style={s.toggleText}>Ingreso</Text></TouchableOpacity>
      </View>
      <Text style={s.fieldLabel}>Concepto</Text><TextInput value={title} onChangeText={setTitle} placeholder="Ej. Compra de materiales" style={s.input}/>
      <Text style={s.fieldLabel}>Valor en pesos colombianos</Text><TextInput value={amount} onChangeText={setAmount} keyboardType="number-pad" placeholder="Ej. 85000" style={s.input}/>
      <Text style={s.fieldLabel}>Categoría</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {categories.map(c=><TouchableOpacity key={c} onPress={()=>setCategory(c)} style={[s.chip,category===c&&s.chipActive]}><Text style={[s.chipText,category===c&&s.chipTextActive]}>{c}</Text></TouchableOpacity>)}
      </ScrollView>
      <TouchableOpacity style={s.saveButton} onPress={saveMovement}><Text style={s.saveText}>{editingId?'Guardar cambios':'Guardar movimiento'}</Text></TouchableOpacity>
    </View></View>}

    <TouchableOpacity style={s.fab} onPress={openNew}><Text style={s.fabText}>＋</Text></TouchableOpacity>
    <View style={s.nav}>{(['Inicio','Movimientos','Cuentas','Negocios','Más'] as Tab[]).map((name,index)=><TouchableOpacity key={name} style={s.navItem} onPress={()=>setTab(name)}><Text style={[s.navIcon,{color:tab===name?C.violet:C.muted}]}>{['⌂','⇄','▣','▤','•••'][index]}</Text><Text style={[s.navText,{color:tab===name?C.violet:C.muted,fontWeight:tab===name?'900':'600'}]}>{name}</Text></TouchableOpacity>)}</View>
  </SafeAreaView>;
}

const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg},header:{paddingHorizontal:22,paddingTop:14,paddingBottom:16,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},eyebrow:{fontSize:10,letterSpacing:1.6,fontWeight:'900',color:C.violet},heading:{fontSize:27,fontWeight:'900',color:C.ink,marginTop:3},avatar:{width:42,height:42,borderRadius:15,backgroundColor:C.lime,alignItems:'center',justifyContent:'center'},content:{paddingHorizontal:20,paddingBottom:115},
 balanceCard:{backgroundColor:C.ink,borderRadius:25,padding:22,marginTop:6},cardLabel:{fontSize:10,letterSpacing:1.2,color:'#C7C8D1',fontWeight:'800'},balance:{fontSize:34,fontWeight:'900',color:'#FFFFFF',marginTop:12},balanceFooter:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:17},balanceCaption:{color:'#C7C8D1',fontSize:12},status:{color:C.lime,fontSize:10,fontWeight:'800'},metrics:{flexDirection:'row',gap:12,marginTop:14},metric:{flex:1,backgroundColor:C.white,borderRadius:18,padding:15},metricLabel:{color:C.muted,fontSize:12,fontWeight:'700'},metricValue:{fontSize:17,fontWeight:'900',marginTop:9},
 sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:26,marginBottom:8},sectionTitle:{fontSize:17,fontWeight:'900',color:C.ink},link:{color:C.violet,fontWeight:'800',fontSize:12},movement:{flexDirection:'row',alignItems:'center',backgroundColor:C.white,borderRadius:17,padding:12,marginTop:9,gap:10},movementIcon:{width:42,height:42,borderRadius:14,alignItems:'center',justifyContent:'center'},movementTitle:{fontSize:13,fontWeight:'800',color:C.ink},muted:{fontSize:11,color:C.muted,marginTop:4},movementAmount:{fontSize:11,fontWeight:'900',textAlign:'right'},amountActions:{alignItems:'flex-end',gap:7},rowActions:{flexDirection:'row',gap:12},actionText:{fontSize:10,color:C.violet,fontWeight:'900'},
 empty:{alignItems:'center',paddingTop:55,paddingHorizontal:25},centerMuted:{textAlign:'center',color:C.muted,lineHeight:21,marginTop:10},note:{fontSize:11,color:C.violet,fontWeight:'700',marginTop:16},search:{backgroundColor:C.white,borderRadius:13,paddingHorizontal:14,paddingVertical:12,fontSize:13,color:C.ink,marginTop:3},chips:{gap:8,paddingVertical:12},chip:{paddingHorizontal:13,paddingVertical:9,borderRadius:20,backgroundColor:'#E8E6E0'},chipActive:{backgroundColor:C.violet},categoryActive:{backgroundColor:C.ink},chipText:{fontSize:11,color:C.muted,fontWeight:'800'},chipTextActive:{color:C.white},results:{fontSize:11,color:C.muted,fontWeight:'700',marginTop:4},
 nav:{position:'absolute',bottom:0,left:0,right:0,backgroundColor:C.white,borderTopWidth:1,borderColor:C.line,flexDirection:'row',paddingTop:10,paddingBottom:16},navItem:{flex:1,alignItems:'center',gap:3},navIcon:{fontSize:21,fontWeight:'900'},navText:{fontSize:9},fab:{position:'absolute',bottom:74,right:22,width:56,height:56,borderRadius:20,backgroundColor:C.violet,alignItems:'center',justifyContent:'center',elevation:5},fabText:{color:'#FFFFFF',fontSize:31,marginTop:-3},
 overlay:{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:'rgba(20,22,35,.45)',justifyContent:'flex-end'},form:{backgroundColor:C.bg,borderTopLeftRadius:26,borderTopRightRadius:26,padding:22,paddingBottom:30},formHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:18},close:{fontSize:20,color:C.muted},toggleRow:{flexDirection:'row',gap:9,marginBottom:18},toggle:{flex:1,padding:13,borderRadius:13,backgroundColor:'#E8E6E0',alignItems:'center'},expenseActive:{backgroundColor:C.coral},incomeActive:{backgroundColor:C.violet},toggleText:{color:C.ink,fontWeight:'900'},fieldLabel:{fontSize:11,fontWeight:'800',color:C.ink,marginBottom:6,marginTop:8},input:{backgroundColor:C.white,borderRadius:12,paddingHorizontal:13,paddingVertical:12,fontSize:14,color:C.ink},saveButton:{backgroundColor:C.violet,borderRadius:14,padding:16,alignItems:'center',marginTop:12},saveText:{color:'#FFFFFF',fontWeight:'900'}
});
