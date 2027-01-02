import Tenant from './Tenant.js';
import Plan from './Plan.js';
import Subscription from './Subscription.js';
import Invoice from './Invoice.js';
import Payment from './Payment.js';
import PlatformUser from './PlatformUser.js';
import PlatformSetting from './PlatformSetting.js';

export async function initMasterModels() {
  await Promise.all([
    Tenant.init(),
    Plan.init(),
    Subscription.init(),
    Invoice.init(),
    Payment.init(),
    PlatformUser.init(),
    PlatformSetting.init(),
  ]);
}