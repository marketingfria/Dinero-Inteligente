import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { requestPinWidget, requestWidgetUpdate } from 'react-native-android-widget';
import { BalanceWidget } from './BalanceWidget';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

type SaleItem = { productId: string; productName: string; quantityDozens: number; unitPricePerDozen: number };
type PurchaseItem = { productId: string; productName: string; quantityDozens: number; unitCostPerDozen: number };
type Movement = { id: string; title: string; category: string; amount: number; kind: 'income' | 'expense'; date: string; businessId?: string | null; saleItems?: SaleItem[]; purchaseItems?: PurchaseItem[] };
type Business = { id: string; name: string; createdAt: string };
type Product = { id: string; businessId: string; name: string; stock: number; minStock: number; cost: number; salePrice?: number; createdAt: string };
type SavingsMovement = { id:string; title:string; amount:number; kind:'deposit'|'withdrawal'; date:string; movementId?:string };
type CashClosure = { id:string; businessId:string; businessName:string; date:string; closedAt:string; income:number; expenses:number; net:number; movementCount:number; movementIds:string[] };
type PlannedEntry = { id:string; title:string; amount:number; kind:'income'|'expense'; scope:'personal'|'business'|'savings'; businessId?:string|null; date:string; status:'pending'|'paid'; paidMovementId?:string };
type Tab = 'Inicio' | 'Movimientos' | 'Explorar' | 'Más';
type ModuleName = 'Negocios' | 'Ahorros' | 'Calendario Financiero' | 'Presupuestos y metas' | 'Estadísticas' | 'Deudas' | 'Informes' | 'Asistente' | 'Usuarios y permisos';
type Filter = 'Todos' | 'Ingresos' | 'Gastos';
const C = { bg:'#F4F2ED', ink:'#202438', violet:'#7957F5', lime:'#B8E84B', coral:'#FF786E', muted:'#77798A', white:'#FFFFFF', line:'#E7E4DE' };
const money = (n:number) => '$ ' + Math.round(n).toLocaleString('es-CO');
const dateKey = (date:Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
const dateLabel = (key:string) => { const [year,month,day]=key.split('-').map(Number); return new Date(year,month-1,day).toLocaleDateString('es-CO'); };
const monthLabel = (date:Date) => date.toLocaleDateString('es-CO',{month:'long',year:'numeric'});
const categories = ['General','Ahorro','Alimentación','Transporte','Vivienda','Salud','Compras','Ventas','Inventario','Servicios','Otros'];
const modules: {title:ModuleName;icon:string;description:string;detail:string}[] = [
  {title:'Negocios',icon:'🏪',description:'Ventas, compras y caja diaria',detail:'Organiza la actividad de cada pequeño negocio, registra ventas y compras y consulta el resultado de la operación.'},
  {title:'Ahorros',icon:'🐬',description:'Un saldo reservado e independiente',detail:'Separa dinero para tus objetivos, registra aportes y retiros y consulta el historial sin modificar Personal ni los negocios.'},
  {title:'Calendario Financiero',icon:'📅',description:'Organiza pagos e ingresos por mes',detail:'Programa gastos e ingresos, consulta vencimientos y registra los pagos cuando realmente se realicen.'},
  {title:'Presupuestos y metas',icon:'🎯',description:'Límites de gasto y objetivos',detail:'Define presupuestos por categoría y metas de ahorro. Podrás revisar cuánto has utilizado y cuánto te falta.'},
  {title:'Estadísticas',icon:'📊',description:'Gráficos y comparaciones',detail:'Visualiza la evolución de tus ingresos, gastos y balance por periodos y categorías.'},
  {title:'Deudas',icon:'🤝',description:'Por cobrar y por pagar',detail:'Lleva el control de compromisos pendientes, fechas de vencimiento y pagos realizados.'},
  {title:'Informes',icon:'📄',description:'Resumen y reportes',detail:'Consulta informes de tus movimientos y resultados, con opciones de exportación en una siguiente etapa.'},
  {title:'Asistente',icon:'✨',description:'Ayuda para organizar tu dinero',detail:'Un espacio de orientación para entender tus movimientos y tomar mejores decisiones financieras.'},
  {title:'Usuarios y permisos',icon:'🔐',description:'Acceso para personas autorizadas',detail:'Administra quién puede acceder a la información y qué acciones puede realizar. Requiere configurar autenticación segura.'}
];

export default function App() { return <SafeAreaProvider><AppContent /></SafeAreaProvider>; }

function AppContent() {
  const insets = useSafeAreaInsets();
  const [tab,setTab] = useState<Tab>('Inicio');
  const [activeModule,setActiveModule] = useState<ModuleName|null>(null);
  const [businesses,setBusinesses] = useState<Business[]>([]);
  const [businessesLoaded,setBusinessesLoaded] = useState(false);
  const [businessForm,setBusinessForm] = useState(false);
  const [businessName,setBusinessName] = useState('');
  const [selectedBusinessDetailId,setSelectedBusinessDetailId] = useState<string|null>(null);
  const [cashClosures,setCashClosures] = useState<CashClosure[]>([]);
  const [cashClosuresLoaded,setCashClosuresLoaded] = useState(false);
  const [plannedEntries,setPlannedEntries] = useState<PlannedEntry[]>([]);
  const [plannedEntriesLoaded,setPlannedEntriesLoaded] = useState(false);
  const [calendarMonth,setCalendarMonth] = useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
  const [selectedCalendarDate,setSelectedCalendarDate] = useState(()=>dateKey(new Date()));
  const [plannedForm,setPlannedForm] = useState(false);
  const [plannedTitle,setPlannedTitle] = useState('');
  const [plannedAmount,setPlannedAmount] = useState('');
  const [plannedKind,setPlannedKind] = useState<'income'|'expense'>('expense');
  const [plannedScope,setPlannedScope] = useState<'personal'|'business'|'savings'>('personal');
  const [plannedBusinessId,setPlannedBusinessId] = useState<string|null>(null);
  const [products,setProducts] = useState<Product[]>([]);
  const [productsLoaded,setProductsLoaded] = useState(false);
  const [productForm,setProductForm] = useState(false);
  const [editingProductId,setEditingProductId] = useState<string|null>(null);
  const [productBusinessId,setProductBusinessId] = useState<string|null>(null);
  const [productName,setProductName] = useState('');
  const [productStock,setProductStock] = useState('');
  const [productMinStock,setProductMinStock] = useState('');
  const [productCost,setProductCost] = useState('');
  const [productSalePrice,setProductSalePrice] = useState('');
  const [saleForm,setSaleForm] = useState(false);
  const [saleBusinessId,setSaleBusinessId] = useState<string|null>(null);
  const [saleProductId,setSaleProductId] = useState<string|null>(null);
  const [saleQuantity,setSaleQuantity] = useState('1');
  const [saleUnitPrice,setSaleUnitPrice] = useState('');
  const [purchaseForm,setPurchaseForm] = useState(false);
  const [purchaseBusinessId,setPurchaseBusinessId] = useState<string|null>(null);
  const [purchaseProductId,setPurchaseProductId] = useState<string|null>(null);
  const [purchaseQuantity,setPurchaseQuantity] = useState('1');
  const [purchaseUnitCost,setPurchaseUnitCost] = useState('');
  const [selectedBusinessId,setSelectedBusinessId] = useState<string|null>(null);
  const [movements,setMovements] = useState<Movement[]>([]);
  const [loaded,setLoaded] = useState(false);
  const [savings,setSavings] = useState<SavingsMovement[]>([]);
  const [savingsLoaded,setSavingsLoaded] = useState(false);
  const [savingsForm,setSavingsForm] = useState(false);
  const [savingsKind,setSavingsKind] = useState<'deposit'|'withdrawal'>('deposit');
  const [savingsTitle,setSavingsTitle] = useState('');
  const [savingsAmount,setSavingsAmount] = useState('');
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
    AsyncStorage.getItem('di_savings').then(value => { if (value) setSavings(JSON.parse(value) as SavingsMovement[]); }).catch(() => setSavings([])).finally(() => setSavingsLoaded(true));
  },[]);
  useEffect(() => {
    if (savingsLoaded) AsyncStorage.setItem('di_savings',JSON.stringify(savings)).catch(() => Alert.alert('Aviso','No se pudo guardar el apartado de ahorros en este dispositivo.'));
  },[savings,savingsLoaded]);
  useEffect(() => {
    AsyncStorage.getItem('di_movements').then(value => {
      if (value) setMovements(JSON.parse(value) as Movement[]);
      else setMovements([]);
    }).catch(() => setMovements([])).finally(() => setLoaded(true));
  },[]);
  useEffect(() => {
    AsyncStorage.getItem('di_products').then(value => { if (value) setProducts(JSON.parse(value) as Product[]); }).catch(() => {}).finally(() => setProductsLoaded(true));
  },[]);
  useEffect(() => {
    AsyncStorage.getItem('di_businesses').then(value => { if (value) setBusinesses(JSON.parse(value) as Business[]); }).catch(() => {}).finally(() => setBusinessesLoaded(true));
  },[]);
  useEffect(() => {
    AsyncStorage.getItem('di_cash_closures').then(value => { if (value) setCashClosures(JSON.parse(value) as CashClosure[]); }).catch(() => setCashClosures([])).finally(() => setCashClosuresLoaded(true));
  },[]);
  useEffect(() => {
    AsyncStorage.getItem('di_planned_entries').then(value => { if (value) setPlannedEntries(JSON.parse(value) as PlannedEntry[]); }).catch(() => setPlannedEntries([])).finally(() => setPlannedEntriesLoaded(true));
  },[]);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem('di_movements',JSON.stringify(movements)).catch(() => Alert.alert('Aviso','No se pudo guardar el cambio en este dispositivo.'));
  },[movements,loaded]);
  useEffect(() => {
    if (businessesLoaded) AsyncStorage.setItem('di_businesses',JSON.stringify(businesses)).catch(() => Alert.alert('Aviso','No se pudo guardar el negocio en este dispositivo.'));
  },[businesses,businessesLoaded]);
  useEffect(() => {
    if (productsLoaded) AsyncStorage.setItem('di_products',JSON.stringify(products)).catch(() => Alert.alert('Aviso','No se pudo guardar el inventario en este dispositivo.'));
  },[products,productsLoaded]);
  useEffect(() => {
    if (cashClosuresLoaded) AsyncStorage.setItem('di_cash_closures',JSON.stringify(cashClosures)).catch(() => Alert.alert('Aviso','No se pudo guardar el cierre de caja en este dispositivo.'));
  },[cashClosures,cashClosuresLoaded]);
  useEffect(() => {
    if (plannedEntriesLoaded) AsyncStorage.setItem('di_planned_entries',JSON.stringify(plannedEntries)).catch(() => Alert.alert('Aviso','No se pudo guardar el calendario financiero en este dispositivo.'));
  },[plannedEntries,plannedEntriesLoaded]);

  useEffect(() => {
    if (!loaded || Platform.OS !== 'android') return;
    const consolidatedBalance = movements.reduce((total, movement) => {
      return total + (movement.kind === 'income' ? movement.amount : -movement.amount);
    }, 0);
    requestWidgetUpdate({
      widgetName: 'BalanceWidget',
      renderWidget: () => <BalanceWidget balanceText={money(consolidatedBalance)} />
    }).catch(() => {});
  },[loaded,movements]);

  const income = useMemo(() => movements.filter(m=>m.kind==='income').reduce((s,m)=>s+m.amount,0),[movements]);
  const expenses = useMemo(() => movements.filter(m=>m.kind==='expense').reduce((s,m)=>s+m.amount,0),[movements]);
  const savingsBalance = useMemo(() => savings.reduce((total,item)=>total+(item.kind==='deposit'?item.amount:-item.amount),0),[savings]);
  const personalMovements = useMemo(() => movements.filter(m=>!m.businessId),[movements]);
  const personalIncome = useMemo(() => personalMovements.filter(m=>m.kind==='income').reduce((s,m)=>s+m.amount,0),[personalMovements]);
  const personalExpenses = useMemo(() => personalMovements.filter(m=>m.kind==='expense').reduce((s,m)=>s+m.amount,0),[personalMovements]);
  const personalBalance = personalIncome-personalExpenses;
  const businessBalances = useMemo(() => businesses.map(b=>{
    const rows=movements.filter(m=>m.businessId===b.id);
    const businessIncome=rows.filter(m=>m.kind==='income').reduce((s,m)=>s+m.amount,0);
    const businessExpenses=rows.filter(m=>m.kind==='expense').reduce((s,m)=>s+m.amount,0);
    return {...b,income:businessIncome,expenses:businessExpenses,balance:businessIncome-businessExpenses};
  }),[businesses,movements]);
  const filtered = useMemo(() => movements.filter(m => {
    const typeOk = filter==='Todos' || (filter==='Ingresos' ? m.kind==='income' : m.kind==='expense');
    const categoryOk = categoryFilter==='Todas' || m.category===categoryFilter;
    const searchOk = (m.title+' '+m.category).toLowerCase().includes(search.trim().toLowerCase());
    return typeOk && categoryOk && searchOk;
  }),[movements,filter,categoryFilter,search]);

  const openNew = () => {
    setEditingId(null); setTitle(''); setAmount(''); setCategory('General'); setKind('expense'); setSelectedBusinessId(null); setForm(true);
  };
  const openBusinessMovement = (businessId:string, movementKind:'income'|'expense') => {
    setEditingId(null); setTitle(''); setAmount(''); setCategory('General'); setKind(movementKind); setSelectedBusinessId(businessId); setForm(true);
  };
  const openEdit = (item:Movement) => {
    if (savings.some(entry=>entry.movementId===item.id)) { Alert.alert('Movimiento vinculado a Ahorros','Para corregir este traslado, elimínalo y regístralo nuevamente desde el apartado correspondiente.'); return; }
    if (item.saleItems?.length || item.purchaseItems?.length) {
      Alert.alert('Movimiento de inventario','Esta operación no se edita como un movimiento común para proteger las existencias. Bórrala (se ajustará el stock si es posible) y regístrala nuevamente.');
      return;
    }
    setEditingId(item.id); setTitle(item.title); setAmount(String(item.amount)); setCategory(item.category); setKind(item.kind); setSelectedBusinessId(item.businessId||null); setForm(true);
  };
  const openSaleForm = (business:Business) => {
    const available=products.filter(p=>p.businessId===business.id&&p.stock>0);
    setSaleBusinessId(business.id);
    setSaleProductId(available[0]?.id||null);
    setSaleQuantity('1');
    setSaleUnitPrice(available[0]?.salePrice?String(available[0].salePrice):'');
    setSaleForm(true);
  };
  const openPurchaseForm = (business:Business) => {
    const available=products.filter(p=>p.businessId===business.id);
    setPurchaseBusinessId(business.id);
    setPurchaseProductId(available[0]?.id||null);
    setPurchaseQuantity('1');
    setPurchaseUnitCost(available[0]?.cost?String(available[0].cost):'');
    setPurchaseForm(true);
  };
  const savePurchase = () => {
    const product=products.find(p=>p.id===purchaseProductId&&p.businessId===purchaseBusinessId);
    const quantity=Number(purchaseQuantity);
    const unitCost=Number(purchaseUnitCost.replace(/[^0-9]/g,''));
    if (!product) { Alert.alert('Selecciona un producto','Registra primero un producto en el inventario de este negocio.'); return; }
    if (!Number.isSafeInteger(quantity)||quantity<=0) { Alert.alert('Cantidad inválida','La cantidad debe ser un número entero de docenas mayor que cero.'); return; }
    if (!Number.isSafeInteger(unitCost)||unitCost<=0) { Alert.alert('Costo pendiente','Indica un costo por docena mayor que cero en pesos colombianos.'); return; }
    const total=quantity*unitCost;
    if (!Number.isSafeInteger(total)) { Alert.alert('Importe demasiado alto','Revisa la cantidad y el costo de la compra.'); return; }
    const purchase:Movement={
      id:Date.now().toString(),title:'Compra: '+product.name+' ('+quantity+' docenas)',category:'Compras',
      amount:total,kind:'expense',date:new Date().toLocaleDateString('es-CO'),businessId:purchaseBusinessId,
      purchaseItems:[{productId:product.id,productName:product.name,quantityDozens:quantity,unitCostPerDozen:unitCost}]
    };
    setProducts(items=>items.map(p=>p.id===product.id?{...p,stock:p.stock+quantity}:p));
    setMovements(items=>[purchase,...items]);
    const returnBusinessId=purchaseBusinessId;
    setPurchaseForm(false); setPurchaseProductId(null); setPurchaseQuantity('1'); setPurchaseUnitCost('');
    setTab('Explorar'); setActiveModule('Negocios'); setSelectedBusinessDetailId(returnBusinessId);
  };
  const saveSale = () => {
    const product=products.find(p=>p.id===saleProductId&&p.businessId===saleBusinessId);
    const quantity=Number(saleQuantity);
    const unitPrice=Number(saleUnitPrice.replace(/[^0-9]/g,''));
    if (!product) { Alert.alert('Selecciona un producto','Este negocio no tiene un producto disponible para vender. Registra uno en el inventario.'); return; }
    if (!Number.isSafeInteger(quantity)||quantity<=0) { Alert.alert('Cantidad inválida','La cantidad debe ser un número entero de docenas mayor que cero.'); return; }
    if (quantity>product.stock) { Alert.alert('Stock insuficiente','Solo tienes '+product.stock+' docenas de '+product.name+'.'); return; }
    if (!Number.isSafeInteger(unitPrice)||unitPrice<=0) { Alert.alert('Precio pendiente','Indica un precio de venta por docena mayor que cero en pesos colombianos.'); return; }
    const total=quantity*unitPrice;
    if (!Number.isSafeInteger(total)) { Alert.alert('Importe demasiado alto','Revisa la cantidad y el precio de la venta.'); return; }
    const sale:Movement={
      id:Date.now().toString(),title:'Venta: '+product.name+' ('+quantity+' docenas)',category:'Ventas',
      amount:total,kind:'income',date:new Date().toLocaleDateString('es-CO'),businessId:saleBusinessId,
      saleItems:[{productId:product.id,productName:product.name,quantityDozens:quantity,unitPricePerDozen:unitPrice}]
    };
    setProducts(items=>items.map(p=>p.id===product.id?{...p,stock:p.stock-quantity}:p));
    setMovements(items=>[sale,...items]);
    const returnBusinessId=saleBusinessId;
    setSaleForm(false); setSaleProductId(null); setSaleQuantity('1'); setSaleUnitPrice('');
    setTab('Explorar'); setActiveModule('Negocios'); setSelectedBusinessDetailId(returnBusinessId);
    if (product.stock-quantity<=product.minStock) Alert.alert('Atención: stock bajo', 'Quedan '+(product.stock-quantity)+' docenas de '+product.name+'.');
  };
  const saveSavingsMovement = () => {
    const value=Number(savingsAmount.replace(/[^0-9]/g,''));
    if (!savingsTitle.trim() || !Number.isSafeInteger(value) || value<=0) { Alert.alert('Datos incompletos','Escribe un concepto y un valor entero mayor que cero.'); return; }
    if (savingsKind==='withdrawal' && value>savingsBalance) { Alert.alert('Saldo insuficiente','No puedes retirar más dinero del saldo disponible en Ahorros.'); return; }
    if (savingsKind==='deposit' && value>personalBalance) { Alert.alert('Saldo personal insuficiente','El aporte no puede superar el saldo disponible en Personal.'); return; }
    const movementId=Date.now().toString(); const entryId=(Date.now()+1).toString(); const deposit=savingsKind==='deposit';
    const transfer:Movement={id:movementId,title:(deposit?'Ahorro: ':'Retiro de ahorros: ')+savingsTitle.trim(),category:deposit?'Ahorro':'Retiro de ahorros',amount:value,kind:deposit?'expense':'income',date:new Date().toLocaleDateString('es-CO'),businessId:null};
    setMovements(items=>[transfer,...items]);
    setSavings(items=>[{id:entryId,title:savingsTitle.trim(),amount:value,kind:savingsKind,date:new Date().toLocaleDateString('es-CO'),movementId},...items]);
    setSavingsForm(false); setSavingsTitle(''); setSavingsAmount('');
  };
  const saveMovement = () => {
    const value = Number(amount.replace(/[^0-9]/g,''));
    if (!title.trim() || !Number.isSafeInteger(value) || value<=0) { Alert.alert('Datos incompletos','Escribe un concepto y un valor entero mayor que cero.'); return; }
    if (category==='Ahorro') {
      if (editingId || kind!=='expense' || selectedBusinessId!==null) { Alert.alert('Aporte personal','Ahorro debe ser un gasto nuevo de Personal, no un ingreso ni un gasto de negocio.'); return; }
      if (value>personalBalance) { Alert.alert('Saldo personal insuficiente','El aporte no puede superar el saldo disponible en Personal.'); return; }
      const movementId=Date.now().toString();
      setMovements(items=>[{id:movementId,title:title.trim(),category:'Ahorro',amount:value,kind:'expense',date:new Date().toLocaleDateString('es-CO'),businessId:null},...items]);
      setSavings(items=>[{id:(Date.now()+1).toString(),title:title.trim(),amount:value,kind:'deposit',date:new Date().toLocaleDateString('es-CO'),movementId},...items]);
    } else if (editingId) {
      setMovements(items=>items.map(m=>m.id===editingId?{...m,title:title.trim(),amount:value,category,kind,businessId:selectedBusinessId}:m));
    } else {
      setMovements(items=>[{id:Date.now().toString(),title:title.trim(),category,amount:value,kind,date:new Date().toLocaleDateString('es-CO'),businessId:selectedBusinessId},...items]);
    }
    const returnBusinessId=!editingId?selectedBusinessId:null;
    setForm(false); setEditingId(null); setTitle(''); setAmount('');
    if (returnBusinessId) { setTab('Explorar'); setActiveModule('Negocios'); setSelectedBusinessDetailId(returnBusinessId); }
    else setTab('Movimientos');
  };
  const openProductForm = (business:Business, product?:Product) => {
    setProductBusinessId(business.id); setEditingProductId(product?.id||null); setProductName(product?.name||''); setProductStock(product?String(product.stock):''); setProductMinStock(product?String(product.minStock):''); setProductCost(product?String(product.cost):''); setProductSalePrice(product?.salePrice?String(product.salePrice):''); setProductForm(true);
  };
  const saveProduct = () => {
    const name=productName.trim(); const stock=Number(productStock); const minStock=Number(productMinStock||'0'); const cost=Number(productCost||'0'); const salePrice=Number(productSalePrice||'0');
    if (!productBusinessId || !name || !Number.isSafeInteger(stock) || stock<0 || !Number.isSafeInteger(minStock) || minStock<0 || !Number.isSafeInteger(cost) || cost<0 || !Number.isSafeInteger(salePrice) || salePrice<0) { Alert.alert('Datos inválidos','Completa el nombre y usa cantidades y valores enteros iguales o mayores que cero.'); return; }
    const businessId=productBusinessId;
    if (editingProductId) setProducts(items=>items.map(p=>p.id===editingProductId?{...p,name,stock,minStock,cost,salePrice}:p));
    else setProducts(items=>[{id:Date.now().toString(),businessId,name,stock,minStock,cost,salePrice,createdAt:new Date().toLocaleDateString('es-CO')},...items]);
    setProductForm(false); setEditingProductId(null); setProductName('');
  };
  const removeProduct = (product:Product) => {
    if (movements.some(m=>m.saleItems?.some(item=>item.productId===product.id)||m.purchaseItems?.some(item=>item.productId===product.id))) {
      Alert.alert('Producto con historial','No se puede eliminar porque tiene ventas o compras registradas. Conservamos el producto para mantener la trazabilidad y los ajustes de inventario.');
      return;
    }
    Alert.alert('Eliminar producto','¿Quieres eliminar '+product.name+' del inventario?', [{text:'Cancelar',style:'cancel'},{text:'Eliminar',style:'destructive',onPress:()=>setProducts(items=>items.filter(p=>p.id!==product.id))}]);
  };
  const saveBusiness = () => {
    const name = businessName.trim();
    if (!name) { Alert.alert('Falta el nombre','Escribe el nombre del negocio.'); return; }
    if (businesses.some(b=>b.name.toLowerCase()===name.toLowerCase())) { Alert.alert('Negocio existente','Ya tienes un negocio con ese nombre.'); return; }
    setBusinesses(items=>[{id:Date.now().toString(),name,createdAt:new Date().toLocaleDateString('es-CO')},...items]);
    setBusinessName(''); setBusinessForm(false);
  };
  const savePlannedEntry = () => {
    const value=Number(plannedAmount.replace(/[^0-9]/g,''));
    if (!plannedTitle.trim() || !Number.isSafeInteger(value) || value<=0) { Alert.alert('Datos incompletos','Escribe un concepto y un valor entero mayor que cero.'); return; }
    if (plannedScope==='business' && (!plannedBusinessId || !businesses.some(b=>b.id===plannedBusinessId))) { Alert.alert('Selecciona un negocio','Elige el negocio al que pertenece este compromiso.'); return; }
    if (plannedScope==='savings' && plannedKind!=='expense') { Alert.alert('Aporte a Ahorros','Un aporte programado se registra como salida de Personal y entrada a Ahorros.'); return; }
    const entry:PlannedEntry={id:Date.now().toString(),title:plannedTitle.trim(),amount:value,kind:plannedKind,scope:plannedScope,businessId:plannedScope==='business'?plannedBusinessId:null,date:selectedCalendarDate,status:'pending'};
    setPlannedEntries(items=>[entry,...items]); setPlannedForm(false); setPlannedTitle(''); setPlannedAmount('');
  };
  const markPlannedAsPaid = (entry:PlannedEntry) => {
    if (entry.status==='paid') return;
    if (entry.scope==='business' && !businesses.some(b=>b.id===entry.businessId)) { Alert.alert('Negocio no disponible','No se encontró el negocio asociado a este compromiso.'); return; }
    if (entry.scope==='savings' && entry.amount>personalBalance) { Alert.alert('Saldo personal insuficiente','No puedes confirmar este aporte porque supera el saldo disponible en Personal.'); return; }
    const movementId=Date.now().toString(); const isSavings=entry.scope==='savings';
    const movement:Movement={id:movementId,title:entry.title,category:isSavings?'Ahorro':'Calendario',amount:entry.amount,kind:isSavings?'expense':entry.kind,date:dateLabel(entry.date),businessId:entry.scope==='business'?entry.businessId:null};
    setMovements(items=>[movement,...items]);
    if (isSavings) setSavings(items=>[{id:(Date.now()+1).toString(),title:entry.title,amount:entry.amount,kind:'deposit',date:dateLabel(entry.date),movementId},...items]);
    setPlannedEntries(items=>items.map(item=>item.id===entry.id?{...item,status:'paid',paidMovementId:movementId}:item));
    Alert.alert('Pago registrado','El movimiento se guardó en '+(isSavings?'Personal y Ahorros':entry.scope==='business'?'el saldo del negocio':'Personal')+'.');
  };
  const removePlannedEntry = (entry:PlannedEntry) => {
    if (entry.status==='paid') { Alert.alert('Compromiso pagado','Para conservar la trazabilidad, elimina o corrige el movimiento real desde Movimientos.'); return; }
    Alert.alert('Eliminar compromiso','¿Quieres quitar "'+entry.title+'" del calendario?',[{text:'Cancelar',style:'cancel'},{text:'Eliminar',style:'destructive',onPress:()=>setPlannedEntries(items=>items.filter(item=>item.id!==entry.id))}]);
  };
  const closeBusinessCash = (business:Business) => {
    const date=new Date().toLocaleDateString('es-CO');
    const alreadyClosed=cashClosures.find(item=>item.businessId===business.id&&item.date===date);
    if (alreadyClosed) { Alert.alert('Caja ya cerrada','Este negocio ya tiene un cierre guardado para hoy. Los movimientos posteriores no se incluyen en ese cierre.'); return; }
    const rows=movements.filter(m=>m.businessId===business.id&&m.date===date);
    const dayIncome=rows.filter(m=>m.kind==='income').reduce((sum,m)=>sum+m.amount,0);
    const dayExpenses=rows.filter(m=>m.kind==='expense').reduce((sum,m)=>sum+m.amount,0);
    const closure:CashClosure={id:Date.now().toString(),businessId:business.id,businessName:business.name,date,closedAt:new Date().toLocaleString('es-CO'),income:dayIncome,expenses:dayExpenses,net:dayIncome-dayExpenses,movementCount:rows.length,movementIds:rows.map(m=>m.id)};
    Alert.alert('Confirmar cierre de caja','Se guardará el resumen de '+business.name+' para '+date+'. Entradas: '+money(dayIncome)+'. Salidas: '+money(dayExpenses)+'. Neto: '+money(dayIncome-dayExpenses)+'. Este registro será una fotografía del día y no cambiará el saldo del negocio.',[
      {text:'Cancelar',style:'cancel'},
      {text:'Cerrar caja',onPress:()=>setCashClosures(items=>[closure,...items])}
    ]);
  };
  const removeBusiness = (business:Business) => {
    const linkedMovements=movements.filter(m=>m.businessId===business.id);
    const linkedClosures=cashClosures.filter(item=>item.businessId===business.id);
    if (linkedMovements.length>0 || linkedClosures.length>0) {
      Alert.alert('Negocio con historial','No se puede eliminar este negocio mientras tenga movimientos o cierres de caja asociados. Conservamos el historial para mantener la trazabilidad.');
      return;
    }
    Alert.alert('Eliminar negocio','Se eliminará el negocio y sus productos del inventario. No hay movimientos asociados.',[
      {text:'Cancelar',style:'cancel'},
      {text:'Eliminar',style:'destructive',onPress:()=>{setBusinesses(items=>items.filter(b=>b.id!==business.id));setProducts(items=>items.filter(p=>p.businessId!==business.id));}}
    ]);
  };
  const pinBalanceWidget = async () => {
    if (Platform.OS !== 'android') {
      Alert.alert('Disponible en Android','El widget de pantalla de inicio está preparado para la versión Android de Dinero Inteligente.');
      return;
    }
    try {
      const requested = await requestPinWidget({widgetName:'BalanceWidget'});
      if (requested) Alert.alert('Solicitud enviada','Confirma la opción de añadir el widget que mostrará Android.');
      else Alert.alert('Añadir widget manualmente','Mantén pulsado un espacio vacío de la pantalla de inicio, entra en Widgets y busca Dinero Inteligente.');
    } catch {
      Alert.alert('No se pudo anclar','Mantén pulsado un espacio vacío de la pantalla de inicio, entra en Widgets y busca Dinero Inteligente.');
    }
  };
  const removeMovement = (item:Movement) => {
    if (item.purchaseItems?.length) {
      const insufficient=item.purchaseItems.find(purchaseItem=>{
        const product=products.find(p=>p.id===purchaseItem.productId);
        return !product || product.stock<purchaseItem.quantityDozens;
      });
      if (insufficient) {
        Alert.alert('No se puede anular la compra','El inventario actual ya no contiene todas las docenas de esta compra. No podemos restarlas sin dejar el stock negativo.');
        return;
      }
    }
    const description=item.saleItems?.length?'¿Eliminar esta venta? Las docenas volverán al inventario.':item.purchaseItems?.length?'¿Anular esta compra? Se restarán del inventario las docenas que se agregaron.':'¿Quieres eliminar "'+item.title+'"? Esta acción no se puede deshacer.';
    Alert.alert('Eliminar movimiento',description,[
      {text:'Cancelar',style:'cancel'},
      {text:'Eliminar',style:'destructive',onPress:()=>{
        if (item.saleItems?.length) {
          setProducts(items=>items.map(p=>{
            const returned=item.saleItems!.filter(saleItem=>saleItem.productId===p.id).reduce((sum,saleItem)=>sum+saleItem.quantityDozens,0);
            return returned?{...p,stock:p.stock+returned}:p;
          }));
        }
        if (item.purchaseItems?.length) {
          setProducts(items=>items.map(p=>{
            const added=item.purchaseItems!.filter(purchaseItem=>purchaseItem.productId===p.id).reduce((sum,purchaseItem)=>sum+purchaseItem.quantityDozens,0);
            return added?{...p,stock:p.stock-added}:p;
          }));
        }
        if (savings.some(entry=>entry.movementId===item.id)) setSavings(items=>items.filter(entry=>entry.movementId!==item.id));
        setPlannedEntries(items=>items.map(entry=>entry.paidMovementId===item.id?{...entry,status:'pending',paidMovementId:undefined}:entry));
        setMovements(items=>items.filter(m=>m.id!==item.id));
      }}
    ]);
  };

  const MovementRow = ({item}:{item:Movement}) => (
    <View style={s.movement}>
      <View style={[s.movementIcon,{backgroundColor:item.kind==='income'?'#EEF7D9':'#FFE8E5'}]}><Text style={{fontSize:18}}>{item.kind==='income'?'↙':'↗'}</Text></View>
      <View style={{flex:1}}>
        <Text style={s.movementTitle}>{item.title}</Text>
        <Text style={s.muted}>{item.category} · {item.date}{item.businessId&&businesses.find(b=>b.id===item.businessId)?' · '+businesses.find(b=>b.id===item.businessId)?.name:''}</Text>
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

  return <View style={s.safe}>
    <StatusBar style="dark"/>
    <View style={[s.header,{paddingTop:14+insets.top}]}><View style={{flex:1}}><Text style={s.eyebrow}>DINERO INTELIGENTE</Text>{activeModule?<TouchableOpacity onPress={()=>setActiveModule(null)}><Text style={s.backLink}>‹ Volver a explorar</Text></TouchableOpacity>:null}<Text style={s.heading}>{activeModule||tab}</Text></View><View style={s.avatar}><Text style={{fontWeight:'900',color:C.ink}}>DI</Text></View></View>
    <ScrollView contentContainerStyle={[s.content,{paddingBottom:115+insets.bottom}]}>
      {tab==='Inicio' && <>
        <View style={s.balanceCard}><Text style={s.cardLabel}>SALDO TOTAL CONSOLIDADO</Text><Text style={s.balance}>{money(income-expenses)}</Text><View style={s.balanceFooter}><Text style={s.balanceCaption}>Personal + negocios · COP</Text><Text style={s.status}>● Datos locales</Text></View></View>
        <TouchableOpacity style={s.widgetPinButton} onPress={pinBalanceWidget} activeOpacity={0.85}><Text style={s.widgetPinIcon}>▣</Text><View style={{flex:1}}><Text style={s.widgetPinTitle}>Anclar saldo en inicio</Text><Text style={s.widgetPinSubtitle}>Añade una tarjeta grande a la pantalla principal del teléfono</Text></View><Text style={s.widgetPinArrow}>›</Text></TouchableOpacity>
        <View style={s.metrics}><View style={s.metric}><Text style={s.metricLabel}>Ingresos totales</Text><Text style={[s.metricValue,{color:'#719C24'}]}>{money(income)}</Text></View><View style={s.metric}><Text style={s.metricLabel}>Gastos totales</Text><Text style={[s.metricValue,{color:C.coral}]}>{money(expenses)}</Text></View></View>
        <View style={s.sectionHead}><Text style={s.sectionTitle}>Saldos separados</Text></View>
        <View style={s.scopeCard}><View style={s.scopeTop}><Text style={s.scopeTitle}>👤 Personal</Text><Text style={s.scopeBalance}>{money(personalIncome-personalExpenses)}</Text></View><View style={s.businessTotals}><Text style={s.businessIncome}>Ingresos {money(personalIncome)}</Text><Text style={s.businessExpense}>Gastos {money(personalExpenses)}</Text></View></View>
        {businessBalances.map(b=><View key={b.id} style={[s.scopeCard,s.businessHomeCard]}><View style={s.scopeTop}><Text style={s.scopeTitle}>🏪 {b.name}</Text><Text style={s.scopeBalance}>{money(b.balance)}</Text></View><View style={s.businessTotals}><Text style={s.businessIncome}>Ingresos {money(b.income)}</Text><Text style={s.businessExpense}>Gastos {money(b.expenses)}</Text></View><TouchableOpacity onPress={()=>{setTab('Explorar');setActiveModule('Negocios');setSelectedBusinessDetailId(b.id);}}><Text style={s.businessManageLink}>Administrar negocio ›</Text></TouchableOpacity></View>)}
        <View style={s.savingsHomeCard}><View style={s.scopeTop}><Text style={s.savingsTitle}>🐬 Ahorros</Text><Text style={s.savingsHomeBalance}>{money(savingsBalance)}</Text></View><Text style={s.savingsCaption}>Saldo reservado · Independiente de Personal y Negocios</Text><TouchableOpacity onPress={()=>{setTab('Explorar');setActiveModule('Ahorros');}}><Text style={s.savingsLink}>Administrar ahorros ›</Text></TouchableOpacity></View>
        {businessBalances.length===0&&<Text style={s.muted}>Cuando agregues un negocio, su saldo aparecerá separado aquí.</Text>}
        <View style={s.sectionHead}><Text style={s.sectionTitle}>Movimientos recientes</Text><TouchableOpacity onPress={()=>setTab('Movimientos')}><Text style={s.link}>Ver todos</Text></TouchableOpacity></View>
        {movements.slice(0,4).map(item=><MovementRow key={item.id} item={item}/>)}
      </>}
      {tab==='Movimientos' && !activeModule && <>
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
      {tab==='Explorar' && !activeModule && <>
        <Text style={s.intro}>Herramientas para organizar tus finanzas personales y tus pequeños negocios.</Text>
        <View style={s.moduleGrid}>
          {modules.map(item=><TouchableOpacity key={item.title} style={s.moduleCard} onPress={()=>{setActiveModule(item.title);if(item.title==='Negocios')setSelectedBusinessDetailId(null);}}>
            <View style={s.moduleIcon}><Text style={{fontSize:25}}>{item.icon}</Text></View>
            <Text style={s.moduleTitle}>{item.title}</Text>
            <Text style={s.moduleDescription}>{item.description}</Text>
            <Text style={s.moduleArrow}>Explorar  ›</Text>
          </TouchableOpacity>)}
        </View>
      </>}
      {tab==='Explorar' && activeModule==='Ahorros' && <>
        <Text style={s.intro}>Ahorros reserva dinero que sale de Personal. Los aportes descuentan el saldo personal y los retiros regresan a Personal. Los negocios permanecen separados.</Text>
        <View style={s.savingsCard}><Text style={s.savingsCardLabel}>SALDO AHORRADO</Text><Text style={s.savingsBalance}>{money(savingsBalance)}</Text><Text style={s.savingsCaption}>Pesos colombianos · Saldo independiente</Text></View>
        <View style={s.businessActions}>
          <TouchableOpacity style={s.savingsDepositButton} onPress={()=>{setSavingsKind('deposit');setSavingsTitle('');setSavingsAmount('');setSavingsForm(true);}}><Text style={s.quickActionText}>＋ Ahorrar</Text></TouchableOpacity>
          <TouchableOpacity style={s.savingsWithdrawButton} onPress={()=>{setSavingsKind('withdrawal');setSavingsTitle('');setSavingsAmount('');setSavingsForm(true);}}><Text style={s.quickActionText}>− Retirar</Text></TouchableOpacity>
        </View>
        <View style={s.sectionHead}><Text style={s.sectionTitle}>Historial de ahorros</Text><Text style={s.results}>{savings.length} registro(s)</Text></View>
        {savings.length===0 ? <Placeholder heading="Empieza tu ahorro" description="Registra tu primer aporte para crear tu saldo de ahorros." icon="🐬"/> : savings.map(item=><View key={item.id} style={s.savingsHistoryRow}><View style={{flex:1}}><Text style={s.movementTitle}>{item.title}</Text><Text style={s.muted}>{item.date} · {item.kind==='deposit'?'Aporte':'Retiro'}</Text></View><Text style={[s.movementAmount,{color:item.kind==='deposit'?'#168C91':C.coral}]}>{item.kind==='deposit'?'+':'−'}{money(item.amount)}</Text></View>)}
      </>}
      {tab==='Explorar' && activeModule==='Negocios' && selectedBusinessDetailId && businesses.some(b=>b.id===selectedBusinessDetailId) && (()=>{ const business=businesses.find(b=>b.id===selectedBusinessDetailId)!; const rows=movements.filter(m=>m.businessId===business.id); const inc=rows.filter(m=>m.kind==='income').reduce((sum,m)=>sum+m.amount,0); const out=rows.filter(m=>m.kind==='expense').reduce((sum,m)=>sum+m.amount,0); const today=new Date().toLocaleDateString('es-CO'); const todayRows=rows.filter(m=>m.date===today); const todayIncome=todayRows.filter(m=>m.kind==='income').reduce((sum,m)=>sum+m.amount,0); const todayExpenses=todayRows.filter(m=>m.kind==='expense').reduce((sum,m)=>sum+m.amount,0); return <>
        <TouchableOpacity onPress={()=>setSelectedBusinessDetailId(null)}><Text style={s.businessManageLink}>‹ Volver a todos los negocios</Text></TouchableOpacity>
        <Text style={s.intro}>Este espacio administra únicamente el dinero de {business.name}. Sus ingresos y gastos no modifican Personal, Ahorros ni otros negocios.</Text>
        <View style={s.businessDetailBalance}><Text style={s.businessDetailLabel}>SALDO DISPONIBLE · {business.name.toUpperCase()}</Text><Text style={s.businessDetailAmount}>{money(inc-out)}</Text><View style={s.businessTotals}><Text style={s.businessDetailIncome}>Ingresos {money(inc)}</Text><Text style={s.businessDetailExpense}>Gastos {money(out)}</Text></View></View>
        <View style={s.businessActions}>
          <TouchableOpacity style={s.businessIncomeAction} onPress={()=>openBusinessMovement(business.id,'income')}><Text style={s.quickActionText}>＋ Registrar ingreso</Text></TouchableOpacity>
          <TouchableOpacity style={s.businessExpenseAction} onPress={()=>openBusinessMovement(business.id,'expense')}><Text style={s.quickActionText}>− Registrar gasto</Text></TouchableOpacity>
        </View>
        <View style={s.dailyBox}><Text style={s.dailyTitle}>CAJA DE HOY · {today}</Text><View style={s.businessTotals}><Text style={s.businessIncome}>Entradas {money(todayIncome)}</Text><Text style={s.businessExpense}>Salidas {money(todayExpenses)}</Text></View><Text style={s.dailyNet}>Movimiento neto del día: {money(todayIncome-todayExpenses)}</Text></View>
        {(()=>{const todayClosure=cashClosures.find(item=>item.businessId===business.id&&item.date===today);const history=cashClosures.filter(item=>item.businessId===business.id).sort((a,b)=>b.id.localeCompare(a.id));return <View style={s.closureBox}><Text style={s.dailyTitle}>CIERRE FORMAL DE CAJA</Text>{todayClosure?<><Text style={s.closureStatus}>✓ Caja cerrada · {todayClosure.closedAt}</Text><Text style={s.closureText}>Entradas {money(todayClosure.income)} · Salidas {money(todayClosure.expenses)}</Text><Text style={s.closureNet}>Neto del cierre: {money(todayClosure.net)}</Text><Text style={s.muted}>{todayClosure.movementCount} movimiento(s) incluidos. Los registros posteriores no modifican este cierre.</Text></>:<><Text style={s.closureText}>Guarda una fotografía de las entradas, salidas y movimientos registrados hoy.</Text><TouchableOpacity style={s.closeCashButton} onPress={()=>closeBusinessCash(business)}><Text style={s.closeCashText}>✓ Cerrar caja del día</Text></TouchableOpacity></>}{history.length>0&&<><Text style={[s.dailyTitle,{marginTop:14}]}>CIERRES ANTERIORES</Text>{history.slice(0,5).map(item=><View key={item.id} style={s.closureHistoryRow}><View style={{flex:1}}><Text style={s.movementTitle}>{item.date}</Text><Text style={s.muted}>{item.movementCount} movimiento(s) · {item.businessName}</Text></View><Text style={s.closureNet}>{money(item.net)}</Text></View>)}</>}</View>;})()}
        <View style={s.sectionHead}><Text style={s.sectionTitle}>Historial del negocio</Text><Text style={s.results}>{rows.length} registro(s)</Text></View>
        {rows.length===0 ? <Placeholder heading="Sin movimientos todavía" description="Registra el primer ingreso o gasto para comenzar a administrar este saldo." icon="🏪"/> : rows.map(item=><MovementRow key={item.id} item={item}/>)}
        <View style={s.businessActions}><TouchableOpacity style={s.saleButton} onPress={()=>openSaleForm(business)}><Text style={s.quickActionText}>＋ Venta de inventario</Text></TouchableOpacity><TouchableOpacity style={s.purchaseButton} onPress={()=>openPurchaseForm(business)}><Text style={s.quickActionText}>− Compra de inventario</Text></TouchableOpacity></View>
        <TouchableOpacity style={s.inventoryManageButton} onPress={()=>setSelectedBusinessDetailId(null)}><Text style={s.inventoryManageText}>Administrar productos e inventario ›</Text></TouchableOpacity>
      </>; })()}
      {tab==='Explorar' && activeModule==='Negocios' && !selectedBusinessDetailId && <>
        <Text style={s.intro}>Cada negocio conserva sus propios ingresos, gastos y saldo, separados de tus finanzas personales. El Inicio muestra además un total consolidado sin mezclar los registros.</Text>
        <TouchableOpacity style={s.saveButton} onPress={()=>{setBusinessName('');setBusinessForm(true);}}><Text style={s.saveText}>＋ Agregar negocio</Text></TouchableOpacity>
        {businesses.length===0 ? <Placeholder heading="Todavía no tienes negocios" description="Agrega tu primer negocio para organizar sus ventas y gastos." icon="🏪"/> : businesses.map(b=>{
          const rows=movements.filter(m=>m.businessId===b.id);
          const inc=rows.filter(m=>m.kind==='income').reduce((sum,m)=>sum+m.amount,0);
          const out=rows.filter(m=>m.kind==='expense').reduce((sum,m)=>sum+m.amount,0);
          const today=new Date().toLocaleDateString('es-CO');
          const todayRows=rows.filter(m=>m.date===today);
          const todayIncome=todayRows.filter(m=>m.kind==='income').reduce((sum,m)=>sum+m.amount,0);
          const todayExpenses=todayRows.filter(m=>m.kind==='expense').reduce((sum,m)=>sum+m.amount,0);
          return <View key={b.id} style={s.businessCard}>
            <View style={s.businessCardTop}><View style={s.businessEmoji}><Text style={{fontSize:23}}>🏪</Text></View><View style={{flex:1}}><Text style={s.moduleTitle}>{b.name}</Text><Text style={s.moduleDescription}>{rows.length} movimiento(s) · Creado {b.createdAt}</Text></View><TouchableOpacity onPress={()=>removeBusiness(b)}><Text style={[s.actionText,{color:C.coral}]}>Borrar</Text></TouchableOpacity></View>
            <Text style={s.businessBalance}>{money(inc-out)}</Text>
            <View style={s.businessTotals}><Text style={s.businessIncome}>Ingresos {money(inc)}</Text><Text style={s.businessExpense}>Gastos {money(out)}</Text></View>
            <View style={s.dailyBox}>
              <Text style={s.dailyTitle}>CAJA DE HOY · {today}</Text>
              <View style={s.businessTotals}><Text style={s.businessIncome}>Entradas {money(todayIncome)}</Text><Text style={s.businessExpense}>Salidas {money(todayExpenses)}</Text></View>
              <Text style={s.dailyNet}>Movimiento neto del día: {money(todayIncome-todayExpenses)}</Text>
            </View>
            <View style={s.inventoryBox}>
              <View style={s.inventoryHeader}><Text style={s.dailyTitle}>INVENTARIO</Text><TouchableOpacity onPress={()=>openProductForm(b)}><Text style={s.link}>＋ Producto</Text></TouchableOpacity></View>
              {products.filter(p=>p.businessId===b.id).length===0 ? <Text style={s.inventoryEmpty}>Todavía no hay productos registrados.</Text> : products.filter(p=>p.businessId===b.id).map(p=><View key={p.id} style={s.productRow}><View style={{flex:1}}><Text style={s.productName}>{p.name}</Text><Text style={s.muted}>Stock: {p.stock} docenas · Mínimo: {p.minStock} docenas · Costo/docena: {money(p.cost)} · Venta/docena: {p.salePrice?money(p.salePrice):'Sin definir'}</Text></View><View style={{alignItems:'flex-end',gap:5}}>{p.stock<=p.minStock&&<Text style={s.lowStock}>Stock bajo</Text>}<View style={s.rowActions}><TouchableOpacity onPress={()=>openProductForm(b,p)}><Text style={s.actionText}>Editar</Text></TouchableOpacity><TouchableOpacity onPress={()=>removeProduct(p)}><Text style={[s.actionText,{color:C.coral}]}>Borrar</Text></TouchableOpacity></View></View></View>)}
            </View>
            <TouchableOpacity style={s.inventoryManageButton} onPress={()=>setSelectedBusinessDetailId(b.id)}><Text style={s.inventoryManageText}>Administrar saldo e historial ›</Text></TouchableOpacity>
            <View style={s.businessActions}>
              <TouchableOpacity style={s.saleButton} onPress={()=>openSaleForm(b)}><Text style={s.quickActionText}>＋ Venta</Text></TouchableOpacity>
              <TouchableOpacity style={s.purchaseButton} onPress={()=>openPurchaseForm(b)}><Text style={s.quickActionText}>− Compra</Text></TouchableOpacity>
            </View>
          </View>;
        })}
      </>}
      {tab==='Explorar' && activeModule==='Calendario Financiero' && (()=>{
        const year=calendarMonth.getFullYear(); const month=calendarMonth.getMonth();
        const firstWeekday=(new Date(year,month,1).getDay()+6)%7; const daysInMonth=new Date(year,month+1,0).getDate();
        const calendarCells=[...Array(firstWeekday).fill(null),...Array.from({length:daysInMonth},(_,index)=>index+1)];
        while(calendarCells.length%7!==0) calendarCells.push(null);
        const monthPrefix=dateKey(calendarMonth).slice(0,7); const monthEntries=plannedEntries.filter(item=>item.date.startsWith(monthPrefix));
        const plannedIncome=monthEntries.filter(item=>item.kind==='income').reduce((sum,item)=>sum+item.amount,0); const plannedExpenses=monthEntries.filter(item=>item.kind==='expense').reduce((sum,item)=>sum+item.amount,0);
        const pendingCount=monthEntries.filter(item=>item.status==='pending').length; const selectedEntries=plannedEntries.filter(item=>item.date===selectedCalendarDate).sort((a,b)=>a.id.localeCompare(b.id)); const todayKey=dateKey(new Date());
        return <>
          <Text style={s.intro}>Planifica tus compromisos por mes. Programar no modifica ningún saldo; el dinero se registra únicamente cuando confirmas el pago.</Text>
          <View style={s.calendarSummary}><View style={s.calendarSummaryCell}><Text style={s.calendarSummaryLabel}>INGRESOS PREVISTOS</Text><Text style={s.calendarIncome}>{money(plannedIncome)}</Text></View><View style={s.calendarSummaryCell}><Text style={s.calendarSummaryLabel}>GASTOS PREVISTOS</Text><Text style={s.calendarExpense}>{money(plannedExpenses)}</Text></View><View style={s.calendarSummaryCell}><Text style={s.calendarSummaryLabel}>PENDIENTES</Text><Text style={s.calendarPending}>{pendingCount}</Text></View></View>
          <View style={s.calendarCard}>
            <View style={s.calendarHeader}><TouchableOpacity style={s.calendarArrow} onPress={()=>{const next=new Date(year,month-1,1);setCalendarMonth(next);setSelectedCalendarDate(dateKey(next));}}><Text style={s.calendarArrowText}>‹</Text></TouchableOpacity><Text style={s.calendarMonth}>{monthLabel(calendarMonth)}</Text><TouchableOpacity style={s.calendarArrow} onPress={()=>{const next=new Date(year,month+1,1);setCalendarMonth(next);setSelectedCalendarDate(dateKey(next));}}><Text style={s.calendarArrowText}>›</Text></TouchableOpacity></View>
            <View style={s.calendarWeek}>{['L','M','X','J','V','S','D'].map((day,index)=><Text key={index} style={s.calendarWeekDay}>{day}</Text>)}</View>
            <View style={s.calendarGrid}>{calendarCells.map((day,index)=>{
              if(day===null) return <View key={'blank-'+index} style={s.calendarDayBlank}/>;
              const key=dateKey(new Date(year,month,day)); const entries=plannedEntries.filter(item=>item.date===key);
              const hasExpense=entries.some(item=>item.kind==='expense'&&item.status==='pending'); const hasIncome=entries.some(item=>item.kind==='income'&&item.status==='pending'); const hasPaid=entries.some(item=>item.status==='paid'); const selected=key===selectedCalendarDate;
              return <TouchableOpacity key={key} style={[s.calendarDay,selected&&s.calendarDaySelected]} onPress={()=>setSelectedCalendarDate(key)}><Text style={[s.calendarDayText,selected&&s.calendarDayTextSelected]}>{day}</Text><View style={s.calendarDots}>{hasExpense&&<View style={[s.calendarDot,{backgroundColor:'#FF786E'}]}/>}{hasIncome&&<View style={[s.calendarDot,{backgroundColor:'#36B9A8'}]}/>}{hasPaid&&<View style={[s.calendarDot,{backgroundColor:'#7957F5'}]}/>}</View></TouchableOpacity>;
            })}</View>
            <View style={s.calendarLegend}><Text style={s.calendarLegendText}>● Gastos</Text><Text style={s.calendarLegendText}>● Ingresos</Text><Text style={s.calendarLegendText}>● Pagados</Text></View>
          </View>
          <View style={s.calendarSelectedHeader}><View style={{flex:1}}><Text style={s.sectionTitle}>{dateLabel(selectedCalendarDate)}</Text><Text style={s.muted}>{selectedEntries.length} compromiso(s) programado(s)</Text></View><TouchableOpacity style={s.calendarAddButton} onPress={()=>{setPlannedTitle('');setPlannedAmount('');setPlannedKind('expense');setPlannedScope('personal');setPlannedBusinessId(null);setPlannedForm(true);}}><Text style={s.calendarAddText}>＋ Programar</Text></TouchableOpacity></View>
          {selectedEntries.length===0 ? <View style={s.calendarEmpty}><Text style={{fontSize:30}}>🗓️</Text><Text style={s.movementTitle}>Día sin compromisos</Text><Text style={s.centerMuted}>Programa un gasto o ingreso para esta fecha.</Text></View> : selectedEntries.map(entry=>{
            const overdue=entry.status==='pending'&&entry.date<todayKey; const scopeLabel=entry.scope==='business'?(businesses.find(b=>b.id===entry.businessId)?.name||'Negocio'):entry.scope==='savings'?'Aporte a Ahorros':'Personal';
            return <View key={entry.id} style={s.plannedRow}><View style={[s.plannedIcon,{backgroundColor:entry.status==='paid'?'#EEEAFE':entry.kind==='income'?'#E4F4EF':'#FFE9E6'}]}><Text style={{fontSize:18}}>{entry.status==='paid'?'✓':entry.kind==='income'?'↙':'↗'}</Text></View><View style={{flex:1}}><Text style={s.movementTitle}>{entry.title}</Text><Text style={s.muted}>{scopeLabel} · {entry.kind==='income'?'Ingreso':'Gasto'}</Text><Text style={[s.plannedStatus,{color:entry.status==='paid'?'#7957F5':overdue?C.coral:'#B17A19'}]}>{entry.status==='paid'?'PAGADO':overdue?'VENCIDO':'PENDIENTE'}</Text></View><View style={s.plannedActions}><Text style={[s.movementAmount,{color:entry.kind==='income'?'#56851B':C.ink}]}>{money(entry.amount)}</Text>{entry.status==='pending'?<><TouchableOpacity onPress={()=>markPlannedAsPaid(entry)}><Text style={s.actionText}>Marcar pagado</Text></TouchableOpacity><TouchableOpacity onPress={()=>removePlannedEntry(entry)}><Text style={[s.actionText,{color:C.coral}]}>Eliminar</Text></TouchableOpacity></>:<Text style={s.plannedPaidLabel}>✓ Registrado</Text>}</View></View>;
          })}
          {monthEntries.length>0&&<Text style={s.calendarFootnote}>El resumen mensual incluye compromisos pendientes y pagados. Los pagos confirmados ya forman parte del historial real.</Text>}
        </>;
      })()}
      {tab==='Explorar' && activeModule && activeModule!=='Negocios' && activeModule!=='Ahorros' && activeModule!=='Calendario Financiero' && <>
        <View style={s.detailCard}>
          <Text style={{fontSize:42}}>{modules.find(m=>m.title===activeModule)?.icon}</Text>
          <Text style={s.sectionTitle}>{activeModule}</Text>
          <Text style={s.centerMuted}>{modules.find(m=>m.title===activeModule)?.detail}</Text>
          <View style={s.pendingPill}><Text style={s.pendingText}>MÓDULO EN PLANIFICACIÓN</Text></View>
        </View>
        <Text style={s.sectionTitle}>Qué incluirá</Text>
        <View style={s.featureRow}><Text style={s.featureIcon}>✓</Text><Text style={s.featureText}>Interfaz integrada con el saldo y los movimientos generales.</Text></View>
        <View style={s.featureRow}><Text style={s.featureIcon}>✓</Text><Text style={s.featureText}>Diseño visual con iconos y pesos colombianos sin decimales.</Text></View>
        <View style={s.featureRow}><Text style={s.featureIcon}>✓</Text><Text style={s.featureText}>Guardado de información y controles para evitar inconsistencias.</Text></View>
      </>}
      {tab==='Más' && <>
        <View style={s.detailCard}><Text style={{fontSize:38}}>⚙️</Text><Text style={s.sectionTitle}>Configuración</Text><Text style={s.centerMuted}>Personaliza tu experiencia y administra la privacidad de tu información.</Text></View>
        <View style={s.settingRow}><Text style={s.featureIcon}>💱</Text><View style={{flex:1}}><Text style={s.moduleTitle}>Moneda</Text><Text style={s.moduleDescription}>Pesos colombianos · Sin decimales</Text></View><Text style={s.settingValue}>COP</Text></View>
        <View style={s.settingRow}><Text style={s.featureIcon}>🎨</Text><View style={{flex:1}}><Text style={s.moduleTitle}>Apariencia</Text><Text style={s.moduleDescription}>Minimalista, vibrante y visual</Text></View><Text style={s.settingValue}>DI</Text></View>
        <View style={s.settingRow}><Text style={s.featureIcon}>🔒</Text><View style={{flex:1}}><Text style={s.moduleTitle}>Privacidad</Text><Text style={s.moduleDescription}>Propietario y personas autorizadas</Text></View><Text style={s.settingValue}>›</Text></View>
      </>}
    </ScrollView>

    {form&&<View style={[s.overlay,{top:insets.top,bottom:insets.bottom}]}><View style={s.form}>
      <View style={s.formHeader}><Text style={s.sectionTitle}>{editingId?'Editar movimiento':'Nuevo movimiento'}</Text><TouchableOpacity onPress={()=>setForm(false)}><Text style={s.close}>✕</Text></TouchableOpacity></View>
      <View style={s.toggleRow}>
        <TouchableOpacity style={[s.toggle,kind==='expense'&&s.expenseActive]} onPress={()=>setKind('expense')}><Text style={s.toggleText}>Gasto</Text></TouchableOpacity>
        <TouchableOpacity style={[s.toggle,kind==='income'&&s.incomeActive]} onPress={()=>setKind('income')}><Text style={s.toggleText}>Ingreso</Text></TouchableOpacity>
      </View>
      <Text style={s.fieldLabel}>Concepto</Text><TextInput value={title} onChangeText={setTitle} placeholder="Ej. Compra de materiales" style={s.input}/>
      <Text style={s.fieldLabel}>Valor en pesos colombianos</Text><TextInput value={amount} onChangeText={setAmount} keyboardType="number-pad" placeholder="Ej. 85000" style={s.input}/>
      <Text style={s.fieldLabel}>Asignar a</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        <TouchableOpacity onPress={()=>setSelectedBusinessId(null)} style={[s.chip,selectedBusinessId===null&&s.chipActive]}><Text style={[s.chipText,selectedBusinessId===null&&s.chipTextActive]}>Personal / General</Text></TouchableOpacity>
        {businesses.map(b=><TouchableOpacity key={b.id} onPress={()=>setSelectedBusinessId(b.id)} style={[s.chip,selectedBusinessId===b.id&&s.chipActive]}><Text style={[s.chipText,selectedBusinessId===b.id&&s.chipTextActive]}>{b.name}</Text></TouchableOpacity>)}
      </ScrollView>
      <Text style={s.fieldLabel}>Categoría</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {categories.map(c=><TouchableOpacity key={c} onPress={()=>{setCategory(c);if(c==='Ahorro'){setKind('expense');setSelectedBusinessId(null);}}} style={[s.chip,category===c&&s.chipActive]}><Text style={[s.chipText,category===c&&s.chipTextActive]}>{c}</Text></TouchableOpacity>)}
      </ScrollView>
      <TouchableOpacity style={s.saveButton} onPress={saveMovement}><Text style={s.saveText}>{editingId?'Guardar cambios':'Guardar movimiento'}</Text></TouchableOpacity>
    </View></View>}


    {plannedForm&&<View style={[s.overlay,{top:insets.top,bottom:insets.bottom}]}><View style={s.form}>
      <View style={s.formHeader}><Text style={s.sectionTitle}>Programar compromiso</Text><TouchableOpacity onPress={()=>setPlannedForm(false)}><Text style={s.close}>✕</Text></TouchableOpacity></View>
      <Text style={s.muted}>Fecha seleccionada: {dateLabel(selectedCalendarDate)}</Text>
      <Text style={s.fieldLabel}>Concepto</Text><TextInput value={plannedTitle} onChangeText={setPlannedTitle} placeholder="Ej. Alquiler, servicios o pago de cliente" style={s.input}/>
      <Text style={s.fieldLabel}>Valor en pesos colombianos</Text><TextInput value={plannedAmount} onChangeText={setPlannedAmount} keyboardType="number-pad" placeholder="Ej. 250000" style={s.input}/>
      <Text style={s.fieldLabel}>Tipo de compromiso</Text><View style={s.toggleRow}><TouchableOpacity style={[s.toggle,plannedKind==='expense'&&s.expenseActive]} onPress={()=>setPlannedKind('expense')}><Text style={s.toggleText}>Gasto</Text></TouchableOpacity><TouchableOpacity style={[s.toggle,plannedKind==='income'&&s.incomeActive,plannedScope==='savings'&&{opacity:0.4}]} disabled={plannedScope==='savings'} onPress={()=>setPlannedKind('income')}><Text style={s.toggleText}>Ingreso</Text></TouchableOpacity></View>
      <Text style={s.fieldLabel}>¿A qué saldo pertenece?</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}><TouchableOpacity style={[s.chip,plannedScope==='personal'&&s.chipActive]} onPress={()=>setPlannedScope('personal')}><Text style={[s.chipText,plannedScope==='personal'&&s.chipTextActive]}>Personal</Text></TouchableOpacity><TouchableOpacity style={[s.chip,plannedScope==='business'&&s.chipActive]} onPress={()=>setPlannedScope('business')}><Text style={[s.chipText,plannedScope==='business'&&s.chipTextActive]}>Negocio</Text></TouchableOpacity><TouchableOpacity style={[s.chip,plannedScope==='savings'&&s.chipActive]} onPress={()=>{setPlannedScope('savings');setPlannedKind('expense');}}><Text style={[s.chipText,plannedScope==='savings'&&s.chipTextActive]}>Ahorros</Text></TouchableOpacity></ScrollView>
      {plannedScope==='business'&&<><Text style={s.fieldLabel}>Selecciona el negocio</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>{businesses.map(b=><TouchableOpacity key={b.id} style={[s.chip,plannedBusinessId===b.id&&s.chipActive]} onPress={()=>setPlannedBusinessId(b.id)}><Text style={[s.chipText,plannedBusinessId===b.id&&s.chipTextActive]}>{b.name}</Text></TouchableOpacity>)}</ScrollView></>}
      <Text style={s.muted}>{plannedScope==='savings'?'Al confirmar, se registrará un gasto de Personal y un aporte vinculado a Ahorros.':'Este compromiso no modificará el saldo hasta que lo marques como pagado.'}</Text>
      <TouchableOpacity style={s.saveButton} onPress={savePlannedEntry}><Text style={s.saveText}>Guardar en calendario</Text></TouchableOpacity>
    </View></View>}

    {savingsForm&&<View style={[s.overlay,{top:insets.top,bottom:insets.bottom}]}><View style={s.form}>
      <View style={s.formHeader}><Text style={s.sectionTitle}>{savingsKind==='deposit'?'Registrar aporte':'Registrar retiro'}</Text><TouchableOpacity onPress={()=>setSavingsForm(false)}><Text style={s.close}>✕</Text></TouchableOpacity></View>
      <View style={s.toggleRow}>
        <TouchableOpacity style={[s.toggle,savingsKind==='deposit'&&s.savingsToggleActive]} onPress={()=>setSavingsKind('deposit')}><Text style={s.toggleText}>Aporte</Text></TouchableOpacity>
        <TouchableOpacity style={[s.toggle,savingsKind==='withdrawal'&&s.expenseActive]} onPress={()=>setSavingsKind('withdrawal')}><Text style={s.toggleText}>Retiro</Text></TouchableOpacity>
      </View>
      <Text style={s.fieldLabel}>Concepto</Text><TextInput value={savingsTitle} onChangeText={setSavingsTitle} placeholder={savingsKind==='deposit'?'Ej. Ahorro mensual':'Ej. Retiro para una meta'} style={s.input}/>
      <Text style={s.fieldLabel}>Valor en pesos colombianos</Text><TextInput value={savingsAmount} onChangeText={setSavingsAmount} keyboardType="number-pad" placeholder="Ej. 100000" style={s.input}/>
      <Text style={s.muted}>{savingsKind==='deposit'?'Saldo Personal disponible: '+money(personalBalance):'Saldo disponible en Ahorros: '+money(savingsBalance)}. {savingsKind==='deposit'?'El aporte se descontará de Personal.':'El retiro se sumará a Personal.'}</Text>
      <TouchableOpacity style={s.savingsSaveButton} onPress={saveSavingsMovement}><Text style={s.saveText}>Guardar {savingsKind==='deposit'?'aporte':'retiro'}</Text></TouchableOpacity>
    </View></View>}

    {saleForm&&<View style={[s.overlay,{top:insets.top,bottom:insets.bottom}]}><View style={s.form}>
      <View style={s.formHeader}><Text style={s.sectionTitle}>Registrar venta</Text><TouchableOpacity onPress={()=>setSaleForm(false)}><Text style={s.close}>✕</Text></TouchableOpacity></View>
      <Text style={s.fieldLabel}>Negocio</Text><Text style={s.input}>{businesses.find(b=>b.id===saleBusinessId)?.name||'Negocio'}</Text>
      <Text style={s.fieldLabel}>Producto</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {products.filter(p=>p.businessId===saleBusinessId).map(p=><TouchableOpacity key={p.id} onPress={()=>{setSaleProductId(p.id);setSaleUnitPrice(p.salePrice?String(p.salePrice):'');}} style={[s.chip,saleProductId===p.id&&s.chipActive]}><Text style={[s.chipText,saleProductId===p.id&&s.chipTextActive]}>{p.name} · {p.stock} doc.</Text></TouchableOpacity>)}
      </ScrollView>
      <Text style={s.fieldLabel}>Cantidad (docenas)</Text><TextInput value={saleQuantity} onChangeText={setSaleQuantity} keyboardType="number-pad" placeholder="Ej. 2" style={s.input}/>
      <Text style={s.fieldLabel}>Precio de venta por docena (COP)</Text><TextInput value={saleUnitPrice} onChangeText={setSaleUnitPrice} keyboardType="number-pad" placeholder="Define el precio en el producto o aquí" style={s.input}/>
      <Text style={s.saleTotal}>Total de la venta: {money((Number(saleQuantity)||0)*(Number(saleUnitPrice.replace(/[^0-9]/g,''))||0))}</Text>
      <Text style={s.muted}>El stock se descontará al confirmar. Cada registro de venta corresponde a un producto.</Text>
      <TouchableOpacity style={s.saveButton} onPress={saveSale}><Text style={s.saveText}>Confirmar venta y descontar stock</Text></TouchableOpacity>
    </View></View>}

    {purchaseForm&&<View style={[s.overlay,{top:insets.top,bottom:insets.bottom}]}><View style={s.form}>
      <View style={s.formHeader}><Text style={s.sectionTitle}>Registrar compra de inventario</Text><TouchableOpacity onPress={()=>setPurchaseForm(false)}><Text style={s.close}>✕</Text></TouchableOpacity></View>
      <Text style={s.fieldLabel}>Negocio</Text><Text style={s.input}>{businesses.find(b=>b.id===purchaseBusinessId)?.name||'Negocio'}</Text>
      <Text style={s.fieldLabel}>Producto</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {products.filter(p=>p.businessId===purchaseBusinessId).map(p=><TouchableOpacity key={p.id} onPress={()=>{setPurchaseProductId(p.id);setPurchaseUnitCost(p.cost?String(p.cost):'');}} style={[s.chip,purchaseProductId===p.id&&s.chipActive]}><Text style={[s.chipText,purchaseProductId===p.id&&s.chipTextActive]}>{p.name} · {p.stock} doc.</Text></TouchableOpacity>)}
      </ScrollView>
      <Text style={s.fieldLabel}>Cantidad comprada (docenas)</Text><TextInput value={purchaseQuantity} onChangeText={setPurchaseQuantity} keyboardType="number-pad" placeholder="Ej. 5" style={s.input}/>
      <Text style={s.fieldLabel}>Costo por docena (COP)</Text><TextInput value={purchaseUnitCost} onChangeText={setPurchaseUnitCost} keyboardType="number-pad" placeholder="Costo de esta compra" style={s.input}/>
      <Text style={s.saleTotal}>Total de la compra: {money((Number(purchaseQuantity)||0)*(Number(purchaseUnitCost.replace(/[^0-9]/g,''))||0))}</Text>
      <Text style={s.muted}>Al confirmar, las docenas se sumarán al inventario y el importe se registrará como gasto de este negocio.</Text>
      <TouchableOpacity style={s.saveButton} onPress={savePurchase}><Text style={s.saveText}>Confirmar compra y aumentar stock</Text></TouchableOpacity>
    </View></View>}

    {productForm&&<View style={[s.overlay,{top:insets.top,bottom:insets.bottom}]}><View style={s.form}>
      <View style={s.formHeader}><Text style={s.sectionTitle}>{editingProductId?'Editar producto':'Agregar producto'}</Text><TouchableOpacity onPress={()=>setProductForm(false)}><Text style={s.close}>✕</Text></TouchableOpacity></View>
      <Text style={s.fieldLabel}>Nombre del producto</Text><TextInput value={productName} onChangeText={setProductName} placeholder="Ej. Jeans clásico" style={s.input}/>
      <Text style={s.fieldLabel}>Existencias actuales (docenas)</Text><TextInput value={productStock} onChangeText={setProductStock} keyboardType="number-pad" placeholder="Ej. 10 docenas" style={s.input}/>
      <Text style={s.fieldLabel}>Alerta cuando queden (docenas)</Text><TextInput value={productMinStock} onChangeText={setProductMinStock} keyboardType="number-pad" placeholder="Ej. 2 docenas" style={s.input}/>
      <Text style={s.fieldLabel}>Costo por docena (COP)</Text><TextInput value={productCost} onChangeText={setProductCost} keyboardType="number-pad" placeholder="Ej. 240000" style={s.input}/>
      <Text style={s.fieldLabel}>Precio de venta por docena (COP)</Text><TextInput value={productSalePrice} onChangeText={setProductSalePrice} keyboardType="number-pad" placeholder="Ej. 320000" style={s.input}/>
      <TouchableOpacity style={s.saveButton} onPress={saveProduct}><Text style={s.saveText}>{editingProductId?'Guardar producto':'Agregar al inventario'}</Text></TouchableOpacity>
    </View></View>}

    {businessForm&&<View style={[s.overlay,{top:insets.top,bottom:insets.bottom}]}><View style={s.form}>
      <View style={s.formHeader}><Text style={s.sectionTitle}>Agregar negocio</Text><TouchableOpacity onPress={()=>setBusinessForm(false)}><Text style={s.close}>✕</Text></TouchableOpacity></View>
      <Text style={s.fieldLabel}>Nombre del negocio</Text><TextInput value={businessName} onChangeText={setBusinessName} placeholder="Ej. Tienda, Boutique, Restaurante" style={s.input} autoFocus/>
      <TouchableOpacity style={s.saveButton} onPress={saveBusiness}><Text style={s.saveText}>Guardar negocio</Text></TouchableOpacity>
    </View></View>}

    <TouchableOpacity style={[s.fab,{bottom:74+insets.bottom}]} onPress={openNew}><Text style={s.fabText}>＋</Text></TouchableOpacity>
    <View style={[s.nav,{paddingBottom:Math.max(insets.bottom,16)}]}>{(['Inicio','Movimientos','Explorar','Más'] as Tab[]).map((name,index)=><TouchableOpacity key={name} style={s.navItem} onPress={()=>{setTab(name);setActiveModule(null);setSelectedBusinessDetailId(null);}}><Text style={[s.navIcon,{color:tab===name?C.violet:C.muted}]}>{['⌂','⇄','▦','•••'][index]}</Text><Text style={[s.navText,{color:tab===name?C.violet:C.muted,fontWeight:tab===name?'900':'600'}]}>{name}</Text></TouchableOpacity>)}</View>
  </View>;
}

const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg},header:{paddingHorizontal:22,paddingTop:14,paddingBottom:16,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},eyebrow:{fontSize:10,letterSpacing:1.6,fontWeight:'900',color:C.violet},heading:{fontSize:27,fontWeight:'900',color:C.ink,marginTop:3},avatar:{width:42,height:42,borderRadius:15,backgroundColor:C.lime,alignItems:'center',justifyContent:'center'},content:{paddingHorizontal:20,paddingBottom:115},
 widgetPinButton:{backgroundColor:C.white,borderRadius:17,padding:14,marginTop:12,flexDirection:'row',alignItems:'center',gap:12},widgetPinIcon:{width:42,height:42,borderRadius:14,backgroundColor:'#F0EDFF',color:C.violet,textAlign:'center',textAlignVertical:'center',fontSize:23,overflow:'hidden'},widgetPinTitle:{fontSize:13,fontWeight:'900',color:C.ink},widgetPinSubtitle:{fontSize:10,color:C.muted,lineHeight:15,marginTop:3},widgetPinArrow:{fontSize:25,color:C.violet,fontWeight:'800'},
 balanceCard:{backgroundColor:C.ink,borderRadius:25,padding:22,marginTop:6},cardLabel:{fontSize:10,letterSpacing:1.2,color:'#C7C8D1',fontWeight:'800'},balance:{fontSize:34,fontWeight:'900',color:'#FFFFFF',marginTop:12},balanceFooter:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:17},balanceCaption:{color:'#C7C8D1',fontSize:12},status:{color:C.lime,fontSize:10,fontWeight:'800'},metrics:{flexDirection:'row',gap:12,marginTop:14},metric:{flex:1,backgroundColor:C.white,borderRadius:18,padding:15},metricLabel:{color:C.muted,fontSize:12,fontWeight:'700'},metricValue:{fontSize:17,fontWeight:'900',marginTop:9},
 backLink:{color:C.violet,fontWeight:'800',fontSize:12,marginTop:8},intro:{color:C.muted,fontSize:13,lineHeight:20,marginTop:2,marginBottom:8},moduleGrid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:10},moduleCard:{width:'48%',backgroundColor:C.white,borderRadius:18,padding:14,minHeight:165},moduleIcon:{width:48,height:48,borderRadius:15,backgroundColor:'#F0EDFF',alignItems:'center',justifyContent:'center',marginBottom:12},moduleTitle:{fontSize:13,fontWeight:'900',color:C.ink},moduleDescription:{fontSize:11,color:C.muted,lineHeight:16,marginTop:5},moduleArrow:{fontSize:11,color:C.violet,fontWeight:'900',marginTop:12},detailCard:{backgroundColor:C.white,borderRadius:22,padding:22,alignItems:'center',marginBottom:20},pendingPill:{backgroundColor:'#F0EDFF',borderRadius:20,paddingHorizontal:12,paddingVertical:8,marginTop:18},pendingText:{color:C.violet,fontSize:9,fontWeight:'900',letterSpacing:1},featureRow:{flexDirection:'row',alignItems:'center',backgroundColor:C.white,borderRadius:14,padding:14,marginTop:9,gap:10},featureIcon:{fontSize:18,color:'#719C24',fontWeight:'900'},featureText:{flex:1,fontSize:12,color:C.ink,lineHeight:18},settingRow:{flexDirection:'row',alignItems:'center',backgroundColor:C.white,borderRadius:15,padding:15,marginTop:10,gap:12},settingValue:{fontSize:12,color:C.violet,fontWeight:'900'},
 calendarSummary:{flexDirection:'row',gap:8,marginTop:10},calendarSummaryCell:{flex:1,backgroundColor:C.white,borderRadius:14,padding:11},calendarSummaryLabel:{fontSize:8,color:C.muted,fontWeight:'900',letterSpacing:.5},calendarIncome:{fontSize:12,color:'#56851B',fontWeight:'900',marginTop:7},calendarExpense:{fontSize:12,color:C.coral,fontWeight:'900',marginTop:7},calendarPending:{fontSize:16,color:C.violet,fontWeight:'900',marginTop:5},calendarCard:{backgroundColor:C.white,borderRadius:20,padding:14,marginTop:12},calendarHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},calendarArrow:{width:34,height:34,borderRadius:11,backgroundColor:'#F0EDFF',alignItems:'center',justifyContent:'center'},calendarArrowText:{fontSize:25,color:C.violet,fontWeight:'800',marginTop:-3},calendarMonth:{fontSize:17,fontWeight:'900',color:C.ink,textTransform:'capitalize'},calendarWeek:{flexDirection:'row',marginTop:14},calendarWeekDay:{width:'14.28%',textAlign:'center',fontSize:10,color:C.muted,fontWeight:'900',paddingBottom:8},calendarGrid:{flexDirection:'row',flexWrap:'wrap'},calendarDayBlank:{width:'14.28%',height:48},calendarDay:{width:'14.28%',height:48,alignItems:'center',justifyContent:'center',borderRadius:12},calendarDaySelected:{backgroundColor:C.violet},calendarDayText:{fontSize:13,color:C.ink,fontWeight:'700'},calendarDayTextSelected:{color:C.white,fontWeight:'900'},calendarDots:{height:7,flexDirection:'row',gap:3,marginTop:3,alignItems:'center'},calendarDot:{width:5,height:5,borderRadius:3},calendarLegend:{flexDirection:'row',justifyContent:'space-around',marginTop:10},calendarLegendText:{fontSize:9,color:C.muted},calendarSelectedHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginTop:20,marginBottom:8,gap:10},calendarAddButton:{backgroundColor:C.violet,borderRadius:12,paddingHorizontal:13,paddingVertical:11},calendarAddText:{fontSize:10,color:C.white,fontWeight:'900'},calendarEmpty:{backgroundColor:C.white,borderRadius:16,padding:20,alignItems:'center',marginTop:8},plannedRow:{backgroundColor:C.white,borderRadius:15,padding:12,marginTop:9,flexDirection:'row',alignItems:'center',gap:10},plannedIcon:{width:38,height:38,borderRadius:13,alignItems:'center',justifyContent:'center'},plannedStatus:{fontSize:8,fontWeight:'900',letterSpacing:.7,marginTop:5},plannedActions:{alignItems:'flex-end',gap:7},plannedPaidLabel:{fontSize:9,color:C.violet,fontWeight:'900'},calendarFootnote:{fontSize:10,color:C.muted,lineHeight:15,marginTop:12,marginBottom:8},
 businessHomeCard:{backgroundColor:'#F0EDFF',borderWidth:1,borderColor:'#D8D0FF'},businessManageLink:{fontSize:11,color:C.violet,fontWeight:'900',marginTop:12},businessDetailBalance:{backgroundColor:'#202438',borderRadius:24,padding:22,marginTop:10},businessDetailLabel:{fontSize:10,letterSpacing:1.2,color:'#D6D1FF',fontWeight:'900'},businessDetailAmount:{fontSize:34,fontWeight:'900',color:'#FFFFFF',marginTop:14},businessDetailIncome:{fontSize:11,color:'#C7EF75',fontWeight:'900'},businessDetailExpense:{fontSize:11,color:'#FF9B93',fontWeight:'900'},businessIncomeAction:{flex:1,backgroundColor:'#EAF4D7',borderRadius:12,padding:14,alignItems:'center'},businessExpenseAction:{flex:1,backgroundColor:'#FFE8E5',borderRadius:12,padding:14,alignItems:'center'},inventoryManageButton:{backgroundColor:'#F0EDFF',borderRadius:12,padding:14,alignItems:'center',marginTop:12},inventoryManageText:{fontSize:11,color:C.violet,fontWeight:'900'},savingsHomeCard:{backgroundColor:'#DDF5F3',borderRadius:18,padding:16,marginTop:12,borderWidth:1,borderColor:'#B6E8E4'},savingsTitle:{fontSize:13,fontWeight:'900',color:'#176F73',flex:1},savingsHomeBalance:{fontSize:17,fontWeight:'900',color:'#176F73'},savingsCaption:{fontSize:10,color:'#397F82',marginTop:7},savingsLink:{fontSize:11,color:'#176F73',fontWeight:'900',marginTop:12},savingsCard:{backgroundColor:'#167F83',borderRadius:24,padding:22,marginTop:8},savingsCardLabel:{fontSize:10,letterSpacing:1.3,color:'#D2F5F1',fontWeight:'900'},savingsBalance:{fontSize:34,fontWeight:'900',color:'#FFFFFF',marginTop:13},savingsDepositButton:{flex:1,backgroundColor:'#CFF0E9',borderRadius:12,padding:14,alignItems:'center'},savingsWithdrawButton:{flex:1,backgroundColor:'#E7E5F4',borderRadius:12,padding:14,alignItems:'center'},savingsToggleActive:{backgroundColor:'#BCE9E4'},savingsSaveButton:{backgroundColor:'#167F83',borderRadius:14,padding:16,alignItems:'center',marginTop:12},savingsHistoryRow:{flexDirection:'row',alignItems:'center',backgroundColor:C.white,borderRadius:15,padding:14,marginTop:9},scopeCard:{backgroundColor:C.white,borderRadius:17,padding:15,marginTop:9},scopeTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:10},scopeTitle:{fontSize:13,fontWeight:'900',color:C.ink,flex:1},scopeBalance:{fontSize:16,fontWeight:'900',color:C.ink},businessCard:{backgroundColor:C.white,borderRadius:18,padding:16,marginTop:12},inventoryBox:{backgroundColor:'#F8F7F3',borderRadius:13,padding:12,marginTop:13},inventoryHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},inventoryEmpty:{fontSize:11,color:C.muted,marginTop:10},productRow:{flexDirection:'row',alignItems:'center',paddingVertical:10,borderBottomWidth:1,borderBottomColor:C.line},productName:{fontSize:12,fontWeight:'900',color:C.ink},lowStock:{fontSize:9,color:'#C34D43',fontWeight:'900',backgroundColor:'#FFE8E5',paddingHorizontal:7,paddingVertical:4,borderRadius:8},businessCardTop:{flexDirection:'row',alignItems:'center',gap:10},businessEmoji:{width:44,height:44,borderRadius:14,backgroundColor:'#F0EDFF',alignItems:'center',justifyContent:'center'},businessBalance:{fontSize:24,fontWeight:'900',color:C.ink,marginTop:15},businessTotals:{flexDirection:'row',justifyContent:'space-between',marginTop:9},saleTotal:{fontSize:18,fontWeight:'900',color:C.ink,marginTop:14},businessIncome:{fontSize:11,color:'#719C24',fontWeight:'800'},businessExpense:{fontSize:11,color:C.coral,fontWeight:'800'},dailyBox:{backgroundColor:'#F4F2ED',borderRadius:13,padding:12,marginTop:14},dailyTitle:{fontSize:9,color:C.muted,fontWeight:'900',letterSpacing:1},dailyNet:{fontSize:11,color:C.ink,fontWeight:'800',marginTop:9},closureBox:{backgroundColor:'#F0EDFF',borderRadius:15,padding:14,marginTop:12},closureStatus:{fontSize:12,color:'#397F24',fontWeight:'900',marginTop:10},closureText:{fontSize:11,color:C.ink,lineHeight:17,marginTop:9},closureNet:{fontSize:12,color:C.violet,fontWeight:'900'},closeCashButton:{backgroundColor:C.violet,borderRadius:12,padding:13,alignItems:'center',marginTop:12},closeCashText:{fontSize:12,color:'#FFFFFF',fontWeight:'900'},closureHistoryRow:{flexDirection:'row',alignItems:'center',paddingVertical:9,borderTopWidth:1,borderTopColor:'#D8D0FF',marginTop:8},businessActions:{flexDirection:'row',gap:9,marginTop:12},saleButton:{flex:1,backgroundColor:'#EAF4D7',borderRadius:12,padding:12,alignItems:'center'},purchaseButton:{flex:1,backgroundColor:'#FFE8E5',borderRadius:12,padding:12,alignItems:'center'},quickActionText:{fontSize:12,color:C.ink,fontWeight:'900'},
 sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:26,marginBottom:8},sectionTitle:{fontSize:17,fontWeight:'900',color:C.ink},link:{color:C.violet,fontWeight:'800',fontSize:12},movement:{flexDirection:'row',alignItems:'center',backgroundColor:C.white,borderRadius:17,padding:12,marginTop:9,gap:10},movementIcon:{width:42,height:42,borderRadius:14,alignItems:'center',justifyContent:'center'},movementTitle:{fontSize:13,fontWeight:'800',color:C.ink},muted:{fontSize:11,color:C.muted,marginTop:4},movementAmount:{fontSize:11,fontWeight:'900',textAlign:'right'},amountActions:{alignItems:'flex-end',gap:7},rowActions:{flexDirection:'row',gap:12},actionText:{fontSize:10,color:C.violet,fontWeight:'900'},
 empty:{alignItems:'center',paddingTop:55,paddingHorizontal:25},centerMuted:{textAlign:'center',color:C.muted,lineHeight:21,marginTop:10},note:{fontSize:11,color:C.violet,fontWeight:'700',marginTop:16},search:{backgroundColor:C.white,borderRadius:13,paddingHorizontal:14,paddingVertical:12,fontSize:13,color:C.ink,marginTop:3},chips:{gap:8,paddingVertical:12},chip:{paddingHorizontal:13,paddingVertical:9,borderRadius:20,backgroundColor:'#E8E6E0'},chipActive:{backgroundColor:C.violet},categoryActive:{backgroundColor:C.ink},chipText:{fontSize:11,color:C.muted,fontWeight:'800'},chipTextActive:{color:C.white},results:{fontSize:11,color:C.muted,fontWeight:'700',marginTop:4},
 nav:{position:'absolute',bottom:0,left:0,right:0,backgroundColor:C.white,borderTopWidth:1,borderColor:C.line,flexDirection:'row',paddingTop:10,paddingBottom:16},navItem:{flex:1,alignItems:'center',gap:3},navIcon:{fontSize:21,fontWeight:'900'},navText:{fontSize:9},fab:{position:'absolute',bottom:74,right:22,width:56,height:56,borderRadius:20,backgroundColor:C.violet,alignItems:'center',justifyContent:'center',elevation:5},fabText:{color:'#FFFFFF',fontSize:31,marginTop:-3},
 overlay:{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:'rgba(20,22,35,.45)',justifyContent:'flex-end'},form:{backgroundColor:C.bg,borderTopLeftRadius:26,borderTopRightRadius:26,padding:22,paddingBottom:30},formHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:18},close:{fontSize:20,color:C.muted},toggleRow:{flexDirection:'row',gap:9,marginBottom:18},toggle:{flex:1,padding:13,borderRadius:13,backgroundColor:'#E8E6E0',alignItems:'center'},expenseActive:{backgroundColor:C.coral},incomeActive:{backgroundColor:C.violet},toggleText:{color:C.ink,fontWeight:'900'},fieldLabel:{fontSize:11,fontWeight:'800',color:C.ink,marginBottom:6,marginTop:8},input:{backgroundColor:C.white,borderRadius:12,paddingHorizontal:13,paddingVertical:12,fontSize:14,color:C.ink},saveButton:{backgroundColor:C.violet,borderRadius:14,padding:16,alignItems:'center',marginTop:12},saveText:{color:'#FFFFFF',fontWeight:'900'}
});
