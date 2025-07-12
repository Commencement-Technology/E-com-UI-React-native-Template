import { useFonts } from "expo-font";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { CartProvider } from "@/context/CartContext";
import { FavoritesProvider } from "@/context/favoriteContext";
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });
    const pathname = usePathname(); // 👈 Get the current path

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);
   useEffect(() => {
    console.log("Navigated to:", pathname); // 👈 Log the current route
  }, [pathname]);
  if (!fontsLoaded) {
    return null;
  }

  return (
     <CartProvider>
       <FavoritesProvider>
    <Stack screenOptions={{ headerShown: false, animation: "fade" }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(home)" />
      <Stack.Screen name="+not-found" />
      <Stack.Screen name="cartScreen" />
      <Stack.Screen name="product" />
      <Stack.Screen name="product/[id]" />
      
    </Stack>
    </FavoritesProvider>
    </CartProvider>
  );
}
