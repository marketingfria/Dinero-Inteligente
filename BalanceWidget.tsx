import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

type BalanceWidgetProps = { balanceText: string };

export function BalanceWidget({ balanceText }: BalanceWidgetProps) {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        width: 'match_parent',
        height: 'match_parent',
        backgroundColor: '#202438',
        borderRadius: 24,
        padding: 18,
        justifyContent: 'space-between',
      }}
    >
      <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <TextWidget text="DINERO INTELIGENTE" style={{ color: '#B8E84B', fontSize: 11, fontWeight: '900' }} />
        <TextWidget text="●" style={{ color: '#B8E84B', fontSize: 13 }} />
      </FlexWidget>
      <FlexWidget style={{ flexDirection: 'column', justifyContent: 'center' }}>
        <TextWidget text="SALDO TOTAL" style={{ color: '#C7C8D1', fontSize: 10, fontWeight: '800' }} />
        <TextWidget text={balanceText} style={{ color: '#FFFFFF', fontSize: 25, fontWeight: '900', marginTop: 6 }} />
      </FlexWidget>
      <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <TextWidget text="Personal + negocios · COP" style={{ color: '#C7C8D1', fontSize: 10 }} />
        <TextWidget text="Abrir  ›" style={{ color: '#B8E84B', fontSize: 11, fontWeight: '900' }} />
      </FlexWidget>
    </FlexWidget>
  );
}
