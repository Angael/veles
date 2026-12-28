import type { LucideIcon, LucideProps } from 'lucide-react-native';
import AppleIcon from 'lucide-react-native/icons/apple';
import BeanIcon from 'lucide-react-native/icons/bean';
import BeefIcon from 'lucide-react-native/icons/beef';
import CakeSliceIcon from 'lucide-react-native/icons/cake-slice';
import CarrotIcon from 'lucide-react-native/icons/carrot';
import CoffeeIcon from 'lucide-react-native/icons/coffee';
import CookingPotIcon from 'lucide-react-native/icons/cooking-pot';
import CroissantIcon from 'lucide-react-native/icons/croissant';
import CupSodaIcon from 'lucide-react-native/icons/cup-soda';
import DropletIcon from 'lucide-react-native/icons/droplet';
import DrumstickIcon from 'lucide-react-native/icons/drumstick';
import DumbbellIcon from 'lucide-react-native/icons/dumbbell';
import EggIcon from 'lucide-react-native/icons/egg';
import FishIcon from 'lucide-react-native/icons/fish';
import MilkIcon from 'lucide-react-native/icons/milk';
import NutIcon from 'lucide-react-native/icons/nut';
import PizzaIcon from 'lucide-react-native/icons/pizza';
import PopcornIcon from 'lucide-react-native/icons/popcorn';
import ShellIcon from 'lucide-react-native/icons/shell';
import UtensilsIcon from 'lucide-react-native/icons/utensils';
import WheatIcon from 'lucide-react-native/icons/wheat';
import WineIcon from 'lucide-react-native/icons/wine';
import type { FoodCategory } from './types';

const categoryIcons: Record<FoodCategory, LucideIcon> = {
  alcohol: WineIcon,
  bread: CroissantIcon,
  condiment: CookingPotIcon,
  dairy: MilkIcon,
  drink: CupSodaIcon,
  egg: EggIcon,
  fish: FishIcon,
  fruit: AppleIcon,
  grain: WheatIcon,
  hotDrink: CoffeeIcon,
  legume: BeanIcon,
  meal: PizzaIcon,
  meat: BeefIcon,
  nut: NutIcon,
  oil: DropletIcon,
  poultry: DrumstickIcon,
  seafood: ShellIcon,
  snack: PopcornIcon,
  supplement: DumbbellIcon,
  sweet: CakeSliceIcon,
  vegetable: CarrotIcon,
};

/** Shown for a food without a photo. */
export function FoodIcon({ category, ...props }: LucideProps & { category: FoodCategory | null }) {
  const Icon = category ? categoryIcons[category] : UtensilsIcon;
  return <Icon {...props} />;
}
