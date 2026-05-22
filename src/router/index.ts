import { createRouter, createWebHistory } from 'vue-router'
import FlightSearch from '../views/flight/FlightSearch.vue'
import FlightDetail from '../views/flight/FlightDetail.vue'
import OrderList from '../views/order/OrderList.vue'
import Login from '../views/user/Login.vue'
import Register from '../views/user/Register.vue'
import HotelSearch from '../views/hotel/HotelSearch.vue'
import HotelDetail from '../views/hotel/HotelDetail.vue'
import ScenicList from '../views/scenic/ScenicList.vue'
import ScenicTickets from '../views/scenic/ScenicTickets.vue'
import CarList from '../views/car/CarList.vue'
import CarDetail from '../views/car/CarDetail.vue'
import MapView from '../views/map/MapView.vue'
import RestaurantList from '../views/restaurant/RestaurantList.vue'
import RestaurantDetail from '../views/restaurant/RestaurantDetail.vue'
import AssistantChat from '../views/assistant/AssistantChat.vue'
import MembershipCenter from '../views/membership/MembershipCenter.vue'
import PaymentDetail from '../views/payment/PaymentDetail.vue'
import CommunityList from '../views/community/CommunityList.vue'
import CommunityCreate from '../views/community/CommunityCreate.vue'
import CommunityDetail from '../views/community/CommunityDetail.vue'
import Cart from '../views/cart/Cart.vue'
import PassengerList from '../views/user/PassengerList.vue'
import GroupBuyJoin from '../views/group-buy/GroupBuyJoin.vue'
import ShortLinkRedirect from '../views/ShortLinkRedirect.vue'

const routes = [
  { path: '/', redirect: '/flight' },
  { path: '/flight', component: FlightSearch },
  { path: '/flight/:id', component: FlightDetail },
  { path: '/hotel', component: HotelSearch },
  { path: '/hotel/:id', component: HotelDetail },
  { path: '/scenic', component: ScenicList },
  { path: '/scenic/:id', component: ScenicTickets },
  { path: '/car', component: CarList },
  { path: '/car/:id', component: CarDetail },
  { path: '/restaurant', component: RestaurantList },
  { path: '/restaurant/:id', component: RestaurantDetail },
  { path: '/order', component: OrderList },
  { path: '/map', component: MapView },
  { path: '/assistant', component: AssistantChat },
  { path: '/membership', component: MembershipCenter },
  { path: '/payment/:id', component: PaymentDetail },
  { path: '/community', component: CommunityList },
  { path: '/community/create', component: CommunityCreate },
  { path: '/community/:id', component: CommunityDetail },
  { path: '/cart', component: Cart },
  { path: '/passenger', component: PassengerList },
  { path: '/group-buy/:id', component: GroupBuyJoin },
  { path: '/s/:code', component: ShortLinkRedirect },
  { path: '/login', component: Login },
  { path: '/register', component: Register }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
