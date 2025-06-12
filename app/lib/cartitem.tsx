// lib/cartitem.tsx
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { ScrollView } from "react-native-virtualized-view";
import { useCart, CartItem as CartItemType } from '../../context/CartContext';

const CartItem: React.FC<CartItemType> = ({
  id,
  title,
  description,
  price,
  originalPrice,
  discount,
  image,
  selectedVariant,
  quantity,
}) => {
  const { updateQuantity, removeFromCart } = useCart();

  const increment = () => updateQuantity(id, quantity + 1);
  const decrement = () => {
    if (quantity > 1) {
      updateQuantity(id, quantity - 1);
    } else {
      removeFromCart(id);
    }
  };

  const handleDelete = () => {
    removeFromCart(id);
  };

  return (
    <ScrollView
      className="flex flex-1 bg-white"
      showsVerticalScrollIndicator={false}
    >
      <View className="relative flex-row items-center justify-between mb-4 bg-white rounded-lg shadow p-4">
        {/* Delete Icon */}
        <TouchableOpacity
          onPress={handleDelete}
          className="absolute top-2 right-5"
        >
          <Ionicons name="trash" size={18} color="red" />
        </TouchableOpacity>

        {/* Product Image */}
        <Image
          source={image}
          className="w-20 h-20 rounded-lg bg-gray-200"
          resizeMode="contain"
        />

        {/* Product Details */}
        <View className="flex-1 ml-4">
          <Text
            className="font-bold text-lg"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {title.length > 13 ? `${title.slice(0, 13)}...` : title}
          </Text>
          <Text
            className="text-gray-500"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {description && description.length > 20
              ? `${description.slice(0, 20)}...`
              : description || selectedVariant}
          </Text>
          <View className="flex-row items-center mt-1">
            <Text className="font-bold text-lg">${price.toFixed(2)}</Text>
            {originalPrice && originalPrice > price && (
              <Text className="text-sm text-gray-400 line-through ml-2">
                ${originalPrice.toFixed(2)}
              </Text>
            )}
          </View>
          {quantity > 1 && (
            <Text className="text-sm text-blue-600 mt-1">
              Total: ${(price * quantity).toFixed(2)}
            </Text>
          )}
        </View>

        {/* Quantity Control */}
        <View className="flex-row items-center mt-8">
          <TouchableOpacity
            onPress={decrement}
            className="w-8 h-8 bg-gray-200 rounded-lg flex items-center justify-center"
          >
            <Text className="text-lg font-bold">-</Text>
          </TouchableOpacity>
          <Text className="mx-4">{quantity}</Text>
          <TouchableOpacity
            onPress={increment}
            className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center"
          >
            <Text className="text-lg font-bold text-white">+</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default CartItem;