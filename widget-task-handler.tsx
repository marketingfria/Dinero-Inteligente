import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { BalanceWidget } from './BalanceWidget';

type StoredMovement = { amount?: number; kind?: 'income' | 'expense' };

function formatMoney(value: number) {
  return '$ ' + Math.round(value).toLocaleString('es-CO');
}

async function readConsolidatedBalance() {
  try {
    const raw = await AsyncStorage.getItem('di_movements');
    const movements = raw ? JSON.parse(raw) as StoredMovement[] : [];
    return movements.reduce((total, movement) => {
      const amount = Number(movement.amount) || 0;
      if (movement.kind === 'income') return total + amount;
      if (movement.kind === 'expense') return total - amount;
      return total;
    }, 0);
  } catch {
    return 0;
  }
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      const balance = await readConsolidatedBalance();
      props.renderWidget(<BalanceWidget balanceText={formatMoney(balance)} />);
      break;
    }
    default:
      break;
  }
}
