import { Component, OnInit, inject } from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/angular/standalone';

import { CartService } from 'src/core/services/cart/cart-service';
import { CheckoutService } from 'src/core/services/checkout/checkout-service';

import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

import { forkJoin, of, switchMap, finalize, catchError } from 'rxjs';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
  standalone: true,
  imports: [
    IonRefresherContent,
    IonRefresher,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
  ],
})
export class CheckoutPage implements OnInit {
  // ==========================================
  // INJECTIONS
  // ==========================================

  private readonly _CartService = inject(CartService);
  private readonly _CheckoutService = inject(CheckoutService);
  private readonly _FormBuilder = inject(FormBuilder);
  private readonly _ToastrService = inject(ToastrService);
  private readonly _Router = inject(Router);

  // ==========================================
  // SIGNALS
  // ==========================================

  token = this._CartService.token;
  cartProducts = this._CartService.cartProducts;
  cartCount = this._CartService.cartCount;
  subTotal = this._CartService.subTotal;
  shippingValue = this._CheckoutService.shippingValue;
  cartId = this._CartService.cartId;

  // ==========================================
  // COMPONENT STATE
  // ==========================================

  step = 1;

  isSubmitting = false;
  isLoadingCart = false;
  submitAttempted = false;

  showBilingAddress = false;

  promoCode: string | number = '';
  paymentMethod: number | null = null;

  payments_arr_avail: any[] = [];

  months_nbe_arr: any[] = [];
  months_mashreq_arr: any[] = [];
  months_cib_arr: any[] = [];
  months_misr_arr: any[] = [];
  months_cairo_arr: any[] = [];
  months_audi_arr: any[] = [];

  cashOnDlivery: any[] = [];
  quantities: any = 1;

  // ==========================================
  // CITIES
  // ==========================================

  cities: string[] = [
    '10Th Of Ramadan City',
    '15 Of May City',
    'Abasya',
    'Abo Rawash',
    'ABOU SOMBO',
    'Abu Zaabal',
    'Agouza',
    'Ain Shams',
    'Al Arish',
    'Al Haram',
    'Al Mahala',
    'Al Marg',
    'Al Matarya',
    'Al Menofiah',
    'Al Monib',
    'Al Nobariah',
    'Al Obour City',
    'AL Qanater',
    'Al Shorouk',
    'Al Tour City',
    'Al Wahat',
    'Al Waraq',
    'Alex Desert Rd.',
    'Alexandria',
    'Assiut',
    'Aswan',
    'Atfeah',
    'Attaba',
    'Awaied-Ras Souda',
    'Badr City',
    'Badrashin',
    'Bahtem',
    'Bani Swif',
    'Bargiel',
    'Beigam',
    'Belbis',
    'Belqas',
    'Benha',
    'Berkeit Sabb',
    'Bolak El Dakrour',
    'Borg Al Arab City',
    'Cairo Suez Desert Rd',
    'Cornish El Nile',
    'Dahab City',
    'Dahshour',
    'Damanhour',
    'Dar El Salam',
    'Desouk',
    'Dokki',
    'Down Town',
    'Dumiatta',
    'Ein Al Sukhna',
    'El Ayat',
    'EL GOUNA',
    'El Hawamdiah',
    'EL Korimat',
    'El Maadi',
    'El Marg',
    'El Qantara Sharq',
    'EL rehab',
    'El Saf',
    'El Salam City',
    'EL SAWAH',
    'El Wadi El Gadid',
    'El Zeitoun',
    'Fayid',
    'Fayoum',
    'Garden City',
    'Ghamrah',
    'Giza',
    'Hadayek El Qobah',
    'Heliopolis',
    'Helwan',
    'High Dam',
    'Hurghada',
    'Imbaba',
    'Inshas',
    'Ismailia',
    'Kafr Al Sheikh',
    'Kaha',
    'Kasr El Einy',
    'Katamiah',
    'Khanka',
    'Luxour',
    'Maadi',
    'Madinaty',
    'Manial El Rodah',
    'Mansheyt Naser',
    'Mansoura',
    'Marabella',
    'Maraqia',
    'Marinah',
    'Marsa Alam',
    'Marsa Matrouh',
    'Meet Ghamr',
    'Menia City',
    'Mohandiseen',
    'Mokattam',
    'Moustorod',
    'Nag Hamadi',
    'Nasr City',
    'New Cairo',
    'New Capital City',
    'New Salhia',
    'Nuwibaa',
    'October City',
    'Omranya',
    'Port Said',
    'Qalioub',
    'Qaliubia',
    'Qena',
    'Quesna',
    'Rafah',
    'Ramsis',
    'RAS GHAREB',
    'Ras Seidr',
    'Ras Shoqeir',
    'Sadat City',
    'Safaga',
    'Saqara',
    'Sedi Kreir',
    'Sharm El Sheikh',
    'Shebin El Koum',
    'Shubra',
    'Shubra El Kheima',
    'Siwa',
    'sohag City',
    'Suez',
    'Taba City',
    'Tanta',
    'Tebin',
    'Torah',
    'Toshka',
    'Wadi El Natroun',
    'Zakazik',
    'Zamalek',
  ];

  hearAboutUs: string[] = [
    'Whatsapp',
    'Facebook',
    'instagram',
    'Tiktok',
    'Call center',
    'Live chat',
    'Website',
  ];

  // ==========================================
  // PAYMENT METHODS
  // ==========================================

  payments_arr = [
    {
      code: 1,
      is_allowed: true,
      name: 'Cash on delivery',
      image: 'assets/icon/payments/cash.png',
    },

    {
      code: 206,
      is_allowed: true,
      name: 'Banque Misr, CIB and NBE 24 months (Payment Link will be sent via SMS)',
      image: 'assets/icon/payments/Paymob logo.png',
    },

    {
      code: 0,
      is_allowed: true,
      name: 'Credit Card on delivery',
      image: 'assets/icon/payments/cdel.png',
    },

    {
      code: 2,
      is_allowed: true,
      name: 'Online Payment',
      image: 'assets/icon/payments/visa.png',
    },

    { code: 5, is_allowed: true, name: '6 months', month_name: '6 months' },
    {
      code: 5,
      is_allowed: true,
      name: 'NBE Installment',
      image: 'assets/icon/payments/BanksLogos-07.png',
    },
    { code: 50, is_allowed: true, name: '12 months', month_name: '12 months' },
    { code: 51, is_allowed: true, name: '18 months', month_name: '18 months' },
    { code: 71, is_allowed: true, name: '36 months', month_name: '36 months' },

    { code: 40, is_allowed: true, name: '6 months', month_name: '6 months' },
    {
      code: 40,
      is_allowed: true,
      name: 'Mashreq Installment',
      image: 'assets/icon/payments/mashrq.png',
    },
    { code: 54, is_allowed: true, name: '12 months', month_name: '12 months' },
    { code: 55, is_allowed: true, name: '18 months', month_name: '18 months' },

    { code: 41, is_allowed: true, name: '6 months', month_name: '6 months' },
    {
      code: 41,
      is_allowed: true,
      name: 'CIB Installment',
      image: 'assets/icon/payments/cib.png',
    },
    { code: 52, is_allowed: true, name: '12 months', month_name: '12 months' },
    { code: 53, is_allowed: true, name: '18 months', month_name: '18 months' },
    { code: 70, is_allowed: true, name: '36 months', month_name: '36 months' },

    { code: 42, is_allowed: true, name: '6 months', month_name: '6 months' },
    {
      code: 42,
      is_allowed: true,
      name: 'MISR Installment',
      image: 'assets/icon/payments/misr.png',
    },
    { code: 60, is_allowed: true, name: '12 months', month_name: '12 months' },
    { code: 61, is_allowed: true, name: '18 months', month_name: '18 months' },

    { code: 43, is_allowed: true, name: '6 months', month_name: '6 months' },
    {
      code: 43,
      is_allowed: true,
      name: 'Banque du cairo Installment',
      image: 'assets/icon/payments/cairo.png',
    },
    { code: 58, is_allowed: true, name: '12 months', month_name: '12 months' },

    { code: 44, is_allowed: true, name: '6 months', month_name: '6 months' },
    {
      code: 44,
      is_allowed: true,
      name: 'Audi Installment',
      image: 'assets/icon/payments/audi.png',
    },
    { code: 56, is_allowed: true, name: '12 months', month_name: '12 months' },
    { code: 57, is_allowed: true, name: '18 months', month_name: '18 months' },

    {
      code: 100,
      is_allowed: true,
      name: 'valU',
      image: 'assets/icon/payments/BanksLogos-05.png',
    },
    {
      code: 101,
      is_allowed: true,
      name: 'FawryPay',
      image: 'assets/icon/payments/fawry_logo.jpg',
    },
    {
      code: 200,
      is_allowed: true,
      name: 'PremiumCard',
      image: 'assets/icon/payments/BanksLogos-09.png',
    },
    {
      code: 201,
      is_allowed: true,
      name: 'Orange',
      image: 'assets/icon/payments/orange.png',
    },
    {
      code: 202,
      is_allowed: true,
      name: 'Contact Shopping',
      image: 'assets/icon/payments/contact_shopping.png',
    },
    {
      code: 203,
      is_allowed: true,
      name: 'Souhoola',
      image: 'assets/icon/payments/souhoola.png',
    },
    {
      code: 204,
      is_allowed: true,
      name: 'Sympl',
      image: 'assets/icon/payments/sympl.png',
    },
    {
      code: 211,
      is_allowed: true,
      name: 'Shahry',
      image: 'assets/icon/payments/Shahry-Egypt-61447-1613559116-1.png',
    },
    {
      code: 213,
      is_allowed: true,
      name: 'Forsa',
      image: 'assets/icon/payments/forsa-logo-05.png',
    },
    {
      code: 215,
      is_allowed: true,
      name: 'Vodafone',
      image: 'assets/icon/payments/vodafone_cash.jpeg',
    },
  ];

  readonly BANK_MONTHS_MAP: Record<string, number[]> = {
    nbe: [5, 50, 51, 71],
    mashreq: [40, 54, 55],
    cib: [41, 52, 53, 70],
    misr: [42, 60, 61],
    cairo: [43, 58],
    audi: [44, 56, 57],
  };

  // ==========================================
  // REACTIVE FORM
  // ==========================================

  checkoutForm: FormGroup = this._FormBuilder.group({
    wafer_cookies: [''],
    wasla_cookies: [''],

    cart: [''],
    code: [''],

    _name: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.pattern(/^[a-zA-Z\u0600-\u06FF\s]+$/),
      ],
    ],

    _email: ['', [Validators.required, Validators.email]],

    _phone: [
      '',
      [Validators.required, Validators.pattern(/^(?:\+20|0)?1[0125][0-9]{8}$/)],
    ],

    promotion: [''],

    _address: ['', [Validators.required, Validators.minLength(5)]],

    _city: ['', Validators.required],

    _billing_address: [''],
    _biling_city: [''],

    hear: [''],

    payment_method: [null, Validators.required],

    preorder_branch: [''],

    from_mobile: [false],
    R2P: [false],
    QR_code: [false],

    orange_account_number: [''],
  });

  // ==========================================
  // INITIALIZATION
  // ==========================================

  ngOnInit(): void {
    this.getAllCart();
  }

  // ==========================================
  // CART ID RESOLUTION
  // ==========================================

  private resolveCartId(): string | null {
    const currentId = this.cartId();

    if (currentId && currentId !== 'null') {
      return String(currentId);
    }

    const preferredId = this.token()
      ? localStorage.getItem('userCartId')
      : localStorage.getItem('xprsCartId');

    const fallbackId = this.token()
      ? localStorage.getItem('xprsCartId')
      : localStorage.getItem('userCartId');

    const id = preferredId || fallbackId;

    if (id && id !== 'null' && id !== 'undefined') {
      this.cartId.set(id);
      return id;
    }

    return null;
  }

  // ==========================================
  // CART
  // ==========================================

  getAllCart(): void {
    const id = this.resolveCartId();

    if (!id) {
      this._ToastrService.warning('Your cart is currently unavailable.');
      return;
    }

    this.isLoadingCart = true;

    this._CartService.getCart(id).subscribe({
      next: (res) => {
        this.isLoadingCart = false;
        const products = res?.cartproduct || [];
        console.log(products);

        this.cartProducts.set(products);
        this.cartCount.set(products.length);

        const subtotal = products.reduce(
          (sum: number, item: any) => sum + (Number(item?.product?.price) || 0),
          0
        );

        this.subTotal.set(subtotal);

        console.log(this.subTotal());

        // Initialize quantities from API
        this.quantities = {};

        products.forEach((item: any) => {
          this.quantities[item.id] = 1;
        });

        // Payment methods depend on loaded products
        this.hiddingPaymentMethod();
      },

      error: (err) => {
        console.error('Get Cart Error:', err);
        this._ToastrService.error('Unable to load your cart.');
      },
    });
  }

  handleRefresh(event: any): void {
    const id = this.resolveCartId();

    if (!id) {
      event.target.complete();
      return;
    }

    this._CartService
      .getCart(id)
      .pipe(finalize(() => event.target.complete()))
      .subscribe({
        next: (res) => {
          const products = res?.cartproduct || [];

          this.cartProducts.set(products);
          this.cartCount.set(products.length);

          this.subTotal.set(Number(res?.total ?? 0));

          this.quantities = {};

          products.forEach((item: any) => {
            this.quantities[item.id] = 1;
          });

          this.hiddingPaymentMethod();
        },

        error: (err) => {
          console.error('Refresh Cart Error:', err);
          this._ToastrService.error('Unable to refresh your cart.');
        },
      });
  }

  // ==========================================
  // QUANTITY
  // ==========================================

  getQuantity(_item: any): number {
    return 1;
  }

  increaseQuantity(_item: any): void {
    return;
  }

  decreaseQuantity(_item: any): void {
    return;
  }

  updateProductCount(item: any): void {
    const id = this.resolveCartId();

    if (!id) {
      this._ToastrService.error('Cart not found.');
      return;
    }

    const qty = this.getQuantity(item);

    const data = {
      cart: id === '0' ? 0 : id,
      product: item.product?.id ?? item.product,
      product_property: item.product_property,
      quantity: qty,
    };

    this._CartService
      .updateCartProduct(data)
      .pipe(switchMap(() => this._CartService.getCart(id)))
      .subscribe({
        next: (res) => {
          this.cartProducts.set(res?.cartproduct || []);
          this.cartCount.set(res?.cartproduct?.length || 0);
          this.subTotal.set(Number(res?.total ?? 0));

          this.hiddingPaymentMethod();
        },

        error: (err) => {
          console.error('Update Quantity Error:', err);

          this._ToastrService.warning(
            'This product cannot be ordered in the selected quantity.'
          );

          this.quantities[item.id] = 1;
        },
      });
  }

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  deleteProductInCart(productId: any): void {
    this._CartService.deleteCart(productId).subscribe({
      next: () => {
        this._ToastrService.success('Product removed from cart successfully.');

        this.getAllCart();
      },

      error: (err) => {
        console.error('Delete Cart Product Error:', err);

        this._ToastrService.error(
          'Unable to remove this product. Please try again.'
        );
      },
    });
  }

  // ==========================================
  // BILLING ADDRESS
  // ==========================================

  toggleBilingAddress(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    this.showBilingAddress = checked;

    const billingAddress = this.checkoutForm.get('_billing_address');
    const billingCity = this.checkoutForm.get('_biling_city');

    if (checked) {
      billingAddress?.setValidators([
        Validators.required,
        Validators.minLength(5),
      ]);

      billingCity?.setValidators([Validators.required]);
    } else {
      billingAddress?.clearValidators();
      billingCity?.clearValidators();

      this.checkoutForm.patchValue({
        _billing_address: this.checkoutForm.get('_address')?.value,
        _biling_city: this.checkoutForm.get('_city')?.value,
      });
    }

    billingAddress?.updateValueAndValidity();
    billingCity?.updateValueAndValidity();
  }

  // ==========================================
  // FORM VALIDATION HELPERS
  // ==========================================

  hasError(controlName: string): boolean {
    const control = this.checkoutForm.get(controlName);

    return !!(
      control &&
      control.invalid &&
      (control.touched || this.submitAttempted)
    );
  }

  getFieldError(controlName: string): string {
    const control = this.checkoutForm.get(controlName);

    if (!control || !control.errors) return '';

    if (control.hasError('required')) {
      const messages: Record<string, string> = {
        _name: 'Please enter your full name.',
        _email: 'Please enter your email address.',
        _phone: 'Please enter your phone number.',
        _address: 'Please enter your street address.',
        _city: 'Please select your city.',
        _billing_address: 'Please enter your billing address.',
        _biling_city: 'Please select your billing city.',
        payment_method: 'Please select a payment method.',
      };

      return messages[controlName] || 'This field is required.';
    }

    if (control.hasError('email')) {
      return 'Please enter a valid email address.';
    }

    if (control.hasError('pattern')) {
      if (controlName === '_phone') {
        return 'Enter a valid Egyptian mobile number (01XXXXXXXXX).';
      }

      if (controlName === '_name') {
        return 'Name can only contain letters and spaces.';
      }
    }

    if (control.hasError('minlength')) {
      if (controlName === '_name') {
        return 'Name must contain at least 3 characters.';
      }

      return 'Please enter at least 5 characters.';
    }

    return 'Please check this field.';
  }

  get formControls(): {
    [key: string]: AbstractControl;
  } {
    return this.checkoutForm.controls;
  }

  // ==========================================
  // PAYMENT METHODS
  // ==========================================

  private pushUnique(arr: any[], item: any): void {
    if (!arr.some((el) => el.code === item.code)) {
      arr.push(item);
    }
  }

  private addToBankArray(code: number, payment: any): void {
    if (this.BANK_MONTHS_MAP['nbe'].includes(code)) {
      this.pushUnique(this.months_nbe_arr, payment);
    }

    if (this.BANK_MONTHS_MAP['mashreq'].includes(code)) {
      this.pushUnique(this.months_mashreq_arr, payment);
    }

    if (this.BANK_MONTHS_MAP['cib'].includes(code)) {
      this.pushUnique(this.months_cib_arr, payment);
    }

    if (this.BANK_MONTHS_MAP['misr'].includes(code)) {
      this.pushUnique(this.months_misr_arr, payment);
    }

    if (this.BANK_MONTHS_MAP['cairo'].includes(code)) {
      this.pushUnique(this.months_cairo_arr, payment);
    }

    if (this.BANK_MONTHS_MAP['audi'].includes(code)) {
      this.pushUnique(this.months_audi_arr, payment);
    }
  }

  hiddingPaymentMethod(): void {
    this._CheckoutService.hiddingPayment().subscribe({
      next: (res: any[]) => {
        if (!res?.length) return;

        // Reset previous results
        this.months_nbe_arr = [];
        this.months_mashreq_arr = [];
        this.months_cib_arr = [];
        this.months_misr_arr = [];
        this.months_cairo_arr = [];
        this.months_audi_arr = [];
        this.cashOnDlivery = [];

        const hiddenCodes = new Set(res.map((item: any) => Number(item.code)));

        const visiblePayments = this.payments_arr
          .filter((payment) => !hiddenCodes.has(payment.code))
          .map((payment) => ({
            ...payment,
            is_allowed: true,
          }));

        this.cartProducts().forEach((cartItem: any) => {
          const productMethods = cartItem?.product?.payment_methods || [];

          productMethods.forEach((productMethod: any) => {
            const payment = visiblePayments.find(
              (item) => Number(item.code) === Number(productMethod.code)
            );

            if (!payment) return;

            payment.is_allowed = productMethod.is_allowed;

            if (!payment.is_allowed) return;

            this.addToBankArray(payment.code, payment);

            if (payment.code === 1) {
              this.pushUnique(this.cashOnDlivery, payment);
            }
          });
        });

        this.payments_arr_avail = visiblePayments.filter(
          (payment) => payment.is_allowed
        );

        // Reset payment if no longer available
        const selectedPayment = Number(
          this.checkoutForm.get('payment_method')?.value
        );

        if (
          selectedPayment &&
          !this.payments_arr_avail.some(
            (payment) => payment.code === selectedPayment
          )
        ) {
          this.checkoutForm.patchValue({
            payment_method: null,
          });
        }
      },

      error: (err) => {
        console.error('Payment Methods Error:', err);
      },
    });
  }

  // ==========================================
  // CHECKOUT
  // ==========================================

  submitCheckout(): void {
    this.submitAttempted = true;

    if (this.isSubmitting) return;

    // Synchronize shipping and billing when same address is selected
    if (!this.showBilingAddress) {
      this.checkoutForm.patchValue({
        _billing_address: this.checkoutForm.get('_address')?.value,
        _biling_city: this.checkoutForm.get('_city')?.value,
      });
    }

    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();

      this._ToastrService.warning(
        'Please complete all required fields correctly.'
      );

      return;
    }

    const id = this.resolveCartId();

    if (!id) {
      this._ToastrService.error(
        'Your cart could not be found. Please refresh and try again.'
      );
      return;
    }

    if (!this.cartProducts().length) {
      this._ToastrService.warning(
        'Your cart is empty. Add products before checkout.'
      );
      return;
    }

    this.isSubmitting = true;

    const formData = this.checkoutForm.getRawValue();

    const data = {
      ...formData,
      cart: id === '0' ? 0 : id,
      code: this.promoCode,
    };

    this.paymentMethod = Number(data.payment_method);

    // Every cart item must be submitted with quantity = 1.
    const CHECKOUT_QUANTITY = 1;

    this._CartService
      .getCart(id)
      .pipe(
        switchMap((res) => {
          const cartProducts = res?.cartproduct || [];

          if (!cartProducts.length) {
            throw new Error('Your cart is empty.');
          }

          // Prepare update requests with fixed quantity = 1
          const updateRequests = cartProducts.map((item: any) => {
            const body = {
              cart: res.id,
              product: item.product?.id ?? item.product,
              product_property: item.product_property,
              quantity: CHECKOUT_QUANTITY,
            };

            console.log('Updating cart item:', body);

            return this._CartService.updateCartProduct(body);
          });

          // Wait until ALL cart items are updated
          return forkJoin(updateRequests).pipe(
            // Fetch cart again to verify backend quantities
            switchMap(() => this._CartService.getCart(id)),

            switchMap((updatedCart) => {
              const updatedProducts = updatedCart?.cartproduct || [];

              console.log('Cart after quantity update:', updatedCart);

              console.table(
                updatedProducts.map((item: any) => ({
                  cartItemId: item.id,
                  productId: item.product?.id ?? item.product,
                  apiQuantity: item.quantity,
                  productQuantity: item.product?.quantity,
                  price: item.product?.price,
                }))
              );

              // Verify that every cart row was updated successfully
              const invalidItems = updatedProducts.filter(
                (item: any) => Number(item.quantity) !== CHECKOUT_QUANTITY
              );

              if (invalidItems.length) {
                throw new Error(
                  'Unable to set all cart product quantities to 1.'
                );
              }

              // Create order only after successful verification
              return this._CheckoutService.addOrder(data);
            })
          );
        }),

        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe({
        next: (orderResponse) => {
          const orderId = orderResponse?.order?.id;

          if (orderId) {
            localStorage.setItem('order_id', String(orderId));
          }

          if (
            this.paymentMethod === 0 ||
            this.paymentMethod === 1 ||
            this.paymentMethod === 206
          ) {
            if (this.paymentMethod === 206) {
              this._ToastrService.success(
                'One of our team will contact you shortly.'
              );
            } else {
              this._ToastrService.success('Order placed successfully!');
            }

            this._Router.navigate(['/home']);
            return;
          }

          this._ToastrService.success(
            'Your order has been submitted successfully.'
          );
        },

        error: (err) => {
          console.error('Checkout Error:', err);

          this._ToastrService.error(
            err?.error?.detail ||
              err?.error?.message ||
              err?.message ||
              'Unable to place your order. Please try again.'
          );
        },
      });
  }

  // ==========================================
  // NAVIGATION
  // ==========================================

  nextStep(step: number): void {
    this.step = step;
  }
}
