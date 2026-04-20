import { AppParamList } from '../navigation/Routes';
import {
  createNavigationContainerRef,
  CommonActions,
  StackActions,
} from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef<AppParamList>();

export async function navigate<Name extends keyof AppParamList>(
  routeName: Name,
  params?: AppParamList[Name],
) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(CommonActions.navigate(routeName, params));
  }
}

export function replace<Name extends keyof AppParamList>(
  routeName: Name,
  params?: AppParamList[Name],
) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(StackActions.replace(routeName, params));
  }
}

export function resetAndNavigate<Name extends keyof AppParamList>(
  routeName: Name,
) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: routeName }],
      }),
    );
  }
}

export async function goBack() {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(CommonActions.goBack());
  }
}

export function push<Name extends keyof AppParamList>(
  routeName: Name,
  params?: AppParamList[Name],
) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(StackActions.push(routeName, params));
  }
}

export async function prepareNavigation() {
  return navigationRef.isReady();
}

export function safePop(count: number = 1) {
  if (navigationRef.isReady() && navigationRef.canGoBack()) {
    navigationRef.dispatch(StackActions.pop(count));
  }
}
