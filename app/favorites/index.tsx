import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "expo-router";
import { router } from "expo-router";
import { useFavorites } from "@/context/favoriteContext";
import { useCart } from "../../context/CartContext";

const FavoriteItem = ({ item }: { item: any }) => {
  const { removeFromFavorites } = useFavorites();
  const { addToCart } = useCart();

  const handleRemoveFromFavorites = () => {
    removeFromFavorites(item.id);
  };

  const handleAddToCart = () => {
    // Add to cart with default variant or first variant
    const selectedVariant = item.variant && item.variant.length > 0 ? item.variant[0] : 'Default';
    addToCart(item, selectedVariant);
  };

  // Calculate discount percentage
  const discountPercentage = Math.round(
    ((item.originalPrice - item.price) / item.originalPrice) * 100
  );

  return (
    <View className="flex-row bg-white rounded-xl border border-gray-200 p-4 mx-4 mb-4 shadow-sm">
      {/* Product Image */}
      <View className="relative">
        <Image
          source={item.image}
          className="w-20 h-20 rounded-lg"
          resizeMode="cover"
        />
        {/* Remove from favorites button */}
        <TouchableOpacity
          onPress={handleRemoveFromFavorites}
          className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center"
        >
          <Ionicons name="close" size={14} color="white" />
        </TouchableOpacity>
      </View>

      {/* Product Details */}
      <View className="flex-1 ml-4">
        <Text className="text-lg font-semibold text-gray-900 mb-1" numberOfLines={2}>
          {item.title}
        </Text>
        
        {/* Rating */}
        <View className="flex-row items-center mb-2">
          <Ionicons name="star" size={14} color="#FF9529" />
          <Text className="text-gray-600 ml-1 text-sm">{item.rating}</Text>
        </View>

        {/* Price Section */}
        <View className="flex-row items-center mb-3">
          <Text className="text-lg font-bold text-gray-900 mr-2">
            ${item.price}
          </Text>
          <Text className="text-sm text-gray-500 line-through mr-2">
            ${item.originalPrice}
          </Text>
          <Text className="text-sm text-orange-500">
            ({discountPercentage}% OFF)
          </Text>
        </View>

        {/* Add to Cart Button */}
        <TouchableOpacity
          onPress={handleAddToCart}
          className="bg-blue-500 rounded-lg py-2 px-4 self-start"
        >
          <Text className="text-white font-semibold text-sm">Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const FavoritesScreen = () => {
  const navigation = useNavigation();
  const { state, clearFavorites } = useFavorites();
  const { items, totalItems } = state;

  // Handle empty favorites
  if (items.length === 0) {
    return (
      <View className="flex-1 bg-gray-100">
        {/* Header */}
        <View className="flex-row justify-between items-center p-4 bg-white shadow">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="border border-gray-200 rounded-full p-2"
          >
            <Ionicons name="arrow-back-outline" size={20} color="black" />
          </TouchableOpacity>
          <Text className="text-xl font-bold">My Favorites</Text>
          <TouchableOpacity className="border border-gray-200 rounded-full p-2">
            <Ionicons
              name="ellipsis-horizontal-outline"
              size={20}
              color="black"
            />
          </TouchableOpacity>
        </View>

        {/* Empty Favorites Message */}
        <View className="flex-1 justify-center items-center">
          <Ionicons name="heart-outline" size={80} color="gray" />
          <Text className="text-xl font-bold mt-4 text-gray-600">No favorites yet</Text>
          <Text className="text-gray-500 mt-2 text-center px-4">
            Add some items to your favorites to see them here
          </Text>
          <TouchableOpacity
            className="mt-6 bg-blue-500 px-6 py-3 rounded-lg"
            onPress={() => router.back()}
          >
            <Text className="text-white font-semibold">Continue Shopping</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100">
      {/* Header */}
      <View className="flex-row justify-between items-center p-4 bg-white shadow">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="border border-gray-200 rounded-full p-2"
        >
          <Ionicons name="arrow-back-outline" size={20} color="black" />
        </TouchableOpacity>
        <View className="flex-row items-center">
          <Text className="text-xl font-bold">My Favorites</Text>
          {totalItems > 0 && (
            <View className="bg-red-500 rounded-full w-6 h-6 justify-center items-center ml-2">
              <Text className="text-white text-xs font-bold">{totalItems}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity 
          onPress={clearFavorites}
          className="border border-gray-200 rounded-full p-2"
        >
          <Ionicons name="trash-outline" size={20} color="red" />
        </TouchableOpacity>
      </View>

      {/* Favorites Items */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <FavoriteItem item={item} />}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      />

      {/* Bottom Summary */}
      <View className="bg-white p-4 border-t border-gray-200">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-lg font-semibold">Total Favorites:</Text>
          <Text className="text-lg font-bold text-blue-500">{totalItems} items</Text>
        </View>
        
        <TouchableOpacity
          className="bg-blue-500 rounded-lg p-4"
          onPress={() => router.push("/home")}
        >
          <Text className="text-white text-center font-semibold text-lg">
            Continue Shopping
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FavoritesScreen;