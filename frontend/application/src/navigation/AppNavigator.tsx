import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../modules/Home/HomeScreen';
import PermissionsScreen from '../modules/Permissions/PermissionsScreen';
import ContactsScreen from '../modules/Contacts/ContactsScreen';
import MediaScreen from '../modules/Media/MediaScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="Home"
                screenOptions={{
                    headerShown: false,
                }}
            >
                <Stack.Screen name="Home" component={HomeScreen} />
                <Stack.Screen name="Permissions" component={PermissionsScreen} />
                <Stack.Screen name="Contacts" component={ContactsScreen} />
                <Stack.Screen name="Media" component={MediaScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
