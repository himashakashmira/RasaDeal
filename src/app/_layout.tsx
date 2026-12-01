import { Tabs } from "expo-router"
import { Ionicons } from "@expo/vector-icons"

const DashboardLayout = () => {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: "#16A34A"
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: "Explore",
                    tabBarIcon: ({ color, size, focused }) => {
                        return (
                            <Ionicons
                                name={focused ? "fast-food" : "fast-food-outline"}
                                size={size}
                                color={color as string}
                            />
                        )
                    }
                }}
            />
            <Tabs.Screen
                name="add"
                options={{
                    title: "Post Deal",
                    tabBarIcon: ({ color, size, focused }) => {
                        return (
                            <Ionicons
                                name={focused ? "add-circle" : "add-circle-outline"}
                                size={size}
                                color={color as string}
                            />
                        )
                    }
                }}
            />
            <Tabs.Screen
                name="orders"
                options={{
                    title: "Reserved",
                    tabBarIcon: ({ color, size, focused }) => {
                        return (
                            <Ionicons
                                name={focused ? "receipt" : "receipt-outline"}
                                size={size}
                                color={color as string}
                            />
                        )
                    }
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: "My Deals",
                    tabBarIcon: ({ color, size, focused }) => {
                        return (
                            <Ionicons
                                name={focused ? "person" : "person-outline"}
                                size={size}
                                color={color as string}
                            />
                        )
                    }
                }}
            />
        </Tabs>
    )
}

export default DashboardLayout