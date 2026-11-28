/* From Uiverse.io by abhinav_7137 - https://uiverse.io/abhinav_7137/tame-vampirebat-54
 * MIT License, Copyright (c) abhinav_7137 (Abhinav)
 */
import "./money-loader.css";

export default function MoneyLoader() {
  return (
    <div className="money-loader" role="img" aria-label="Animated wallet, rupee symbol, and money">
      <div className="money-loader__notes" aria-hidden="true"><span>₹</span><span>₹</span><span>₹</span></div>
      <div className="money-loader__wallet" aria-hidden="true"><span className="money-loader__wallet-mark">₹</span><span className="money-loader__wallet-button" /></div>
      <div className="money-loader__dots" aria-hidden="true"><i /><i /><i /></div>
    </div>
  );
}
