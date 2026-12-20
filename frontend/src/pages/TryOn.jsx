import { useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { productAPI, variantAPI } from '../services/api';
import FittingRoom from './FittingRoom';

export default function TryOn() {
  const { state } = useLocation();
  const { addToCart } = useContext(CartContext);
  return <FittingRoom product={state?.product} variant={state?.variant}
    addToCart={addToCart} productAPI={productAPI} variantAPI={variantAPI} />;
}
