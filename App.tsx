import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { HomeScreen } from "./src/screens/HomeScreen";
import { TimelineScreen } from "./src/screens/TimelineScreen";
import { NotesScreen } from "./src/screens/NotesScreen";
import { SearchScreen } from "./src/screens/SearchScreen";
import { EventProvider } from "./src/state/EventContext";
import { Icon } from "./src/components/Icon";

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <EventProvider>
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={{
              headerTitleStyle: { fontSize: 16 },
              tabBarLabelStyle: { fontSize: 12 },
              tabBarActiveTintColor: "#111",
              tabBarInactiveTintColor: "#777"
            }}
          >
            <Tab.Screen
              name="Home"
              component={HomeScreen}
              options={{
                tabBarIcon: ({ color, size }) => <Icon name="home" color={color} size={size} />
              }}
            />
            <Tab.Screen
              name="Timeline"
              component={TimelineScreen}
              options={{
                tabBarIcon: ({ color, size }) => <Icon name="timeline" color={color} size={size} />
              }}
            />
            <Tab.Screen
              name="Notes"
              component={NotesScreen}
              options={{
                tabBarIcon: ({ color, size }) => <Icon name="note" color={color} size={size} />
              }}
            />
            <Tab.Screen
              name="Search"
              component={SearchScreen}
              options={{
                tabBarIcon: ({ color, size }) => <Icon name="search" color={color} size={size} />
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </EventProvider>
    </SafeAreaProvider>
  );
}
