import React from 'react';
import {Text, View} from 'react-native';
import Toast from 'react-native-toast-message';
import {colors, typography} from '../../theme';
import {wp} from '../../utils/responsive';

const baseText = {fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.sm};
const ViewToast = ({text1, text2, accent, background}) => (
  <View style={{width: '92%', alignSelf: 'center', flexDirection: 'row', alignItems: 'center', backgroundColor: background, borderLeftWidth: 4, borderLeftColor: accent, borderRadius: wp(14), paddingHorizontal: wp(15), paddingVertical: wp(12), elevation: 5}}>
    <View style={{flex: 1}}>
      {!!text1 && <Text style={[baseText, {color: colors.text, fontWeight: '700'}]}>{text1}</Text>}
      {!!text2 && <Text style={[baseText, {color: colors.textSecondary, marginTop: 3}]}>{text2}</Text>}
    </View>
  </View>
);
const config = {
  success: props => <ViewToast {...props} accent={colors.success} background={colors.successBackground} />,
  error: props => <ViewToast {...props} accent={colors.error} background={colors.errorBackground} />,
  info: props => <ViewToast {...props} accent={colors.primary} background={colors.primarySoft} />,
};
const AppToast = () => <Toast config={config} topOffset={wp(48)} />;
export default AppToast;
