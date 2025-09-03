import { StyleSheet, Text, View } from 'react-native';
import styles from './styles';
import Video from 'react-native-video';
import { useAppStore } from '../../store/appStore';

export default function SplashScreen() {
  const setSplashFinished = useAppStore(state => state.setSplashFinished);
  return (
    <View style={styles.container}>
      <Video
        source={require('../../assets/video/splash-screen-video.mp4')}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
        repeat={false}
        muted
        playInBackground={false}
        playWhenInactive={false}
        controls={false}
        onEnd={() => setSplashFinished(true)}
      />
    </View>
  );
}
