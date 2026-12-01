# Part D process view (4+1)

The diagrams below show the runtime collaboration for Ordering and Payment. They complement the module/class
view in [the viva guide](./part-d-viva-guide.md): Checkout is a Facade over module contracts, while payment
and order transitions remain owned by their respective modules.

## Logical and development views

- **Logical view:** `Order` is the aggregate root; `OrderLine` stores the product, price, seller, and optional
  variant snapshot. `CheckoutFacade` coordinates module contracts and `OrderService` owns order transitions.
- **Development view:** Ordering, Payment, Cart, Catalog, Inventory, Shipping, and Promotion are separate
  modules in the modular monolith. They share public contracts, not each other's persistence entities.
- **Process view:** checkout, payment callbacks, cancellation, and shipment creation are shown below.
- **Physical view:** the current demo runs the ASP.NET Core API, Next.js frontend, and PostgreSQL. Providers in
  `AppMode=Mock` are simulations; this is not a production payment deployment.
- **Scenarios (+1):** checkout with COD/Momo, callback retry, customer cancellation, and shipment tracking.

## Checkout sequence

```mermaid
sequenceDiagram
    actor Customer
    participant UI as Checkout page
    participant API as OrdersController
    participant Facade as CheckoutFacade
    participant Cart as ICartService
    participant Catalog as ICatalogService
    participant Ship as IShippingService
    participant Promo as IPromotionService
    participant Stock as IInventoryService
    participant DB as PostgreSQL
    participant Pay as IPaymentService
    participant Events as DomainEventInterceptor

    Customer->>UI: Submit address, payment method, voucher
    UI->>API: POST /orders/checkout + Idempotency-Key
    API->>Facade: CheckoutAsync(customerId, request, key)
    Facade->>DB: Look up (customerId, key)
    alt Existing order found
        DB-->>Facade: Existing order and line snapshots
        Facade-->>API: Replay original order response
        API-->>UI: 200 order result
    else New checkout
        Facade->>Cart: GetCartAsync(customerId)
        Facade->>Catalog: GetProductsAsync(productIds)
        Facade->>Ship: QuoteAsync(orderId, address, quantity)
        Facade->>Promo: ApplyAsync(voucher, subtotal, shipping fee)
        Facade->>Stock: TryReserveAsync(lines)
        alt Stock unavailable
            Stock-->>Facade: false
            Facade-->>API: Out-of-stock error
        else Stock reserved
            Facade->>DB: Save Order and OrderLine snapshots
            alt Total is zero
                Facade->>DB: SettleWithoutPayment
            else Total is positive
                Facade->>Pay: CreatePaymentAsync(orderId, total, method)
                Pay-->>Facade: Payment URL/reference (Momo) or COD result
            end
            Facade->>DB: Persist successful payment result
            Facade->>DB: MarkPlaced + SaveChanges
            DB->>Events: Publish OrderPlacedEvent after commit
            Facade->>Cart: ClearAsync (best effort; error is logged)
            Facade-->>API: CheckoutResponse
            API-->>UI: 200 order result
        end
    end
```

The frontend creates one key for the checkout attempt and reuses it on retries. The database enforces a unique
`(CustomerId, IdempotencyKey)` pair. A replay returns the stored order without reserving inventory again.
Cancelled orders are not replayed as a successful checkout; the customer must start a new attempt with a new
key. If cart cleanup fails, the original successful response is preserved and the error is logged.

## Mock Momo callback sequence

```mermaid
sequenceDiagram
    actor Customer
    participant UI as Payment result page
    participant Callback as PaymentCallbacksController
    participant Payment as PaymentService/MomoProvider
    participant Orders as IOrderPaymentService
    participant DB as PostgreSQL

    Customer->>UI: Select simulate successful payment
    UI->>Callback: POST /payments/momo/callback
    Callback->>Callback: Require Development and AppMode=Mock
    alt Mock callback disabled
        Callback-->>UI: 404 Not Found
    else Mock callback enabled
        Callback->>Payment: HandleCallbackAsync(method, payload)
        Payment->>Payment: Validate mock orderId/paid/reference fields
        Payment->>Orders: MarkPaidAsync(orderId, method, reference)
        Orders->>DB: Load order and compare payment method/state
        alt Pending Momo order
            Orders->>DB: Save Paid + reference
            Orders-->>Payment: Changed
        else Already Paid, Cancelled, or method mismatch
            Orders->>Orders: Log reconciliation/mismatch where applicable
            Orders-->>Payment: No state change
        end
        Payment-->>Callback: Callback handled
        Callback-->>UI: 200 OK
        UI->>Orders: GET /orders/{id}
        Orders-->>UI: Current order status
    end
```

This callback is deliberately a mock-only demo control, not a Momo signature verifier. Production/sandbox
payments must use provider signature, amount, currency, and reference verification before changing order state.

## Cancellation and tracking sequence

```mermaid
sequenceDiagram
    actor Customer
    participant API as OrdersController
    participant Orders as OrderService
    participant Stock as IInventoryService
    participant DB as PostgreSQL
    participant Events as DomainEventInterceptor
    participant Shipping as OrderConfirmedShipmentHandler
    participant Provider as IShippingProvider

    Customer->>API: POST /orders/{id}/cancel
    API->>Orders: CancelForCustomerAsync
    Orders->>DB: Load owned Pending order
    Orders->>Stock: ReleaseAsync(order lines)
    alt Release fails
        Stock-->>Orders: Error
        Orders-->>API: Error; order remains Pending for retry
    else Release succeeds
        Orders->>DB: Save Cancelled
        alt Save fails
            Orders->>Stock: TryReserveAsync (compensate)
        else Save succeeds
            DB->>Events: Publish OrderCancelledEvent after commit
            API-->>Customer: 200 OK
        end
    end

    Note over Events,Provider: On a separate Confirmed transition
    Events->>Shipping: OrderConfirmedEvent(orderId, customerId)
    Shipping->>Provider: CreateShipmentAsync(order/address/quantity)
    Provider-->>Shipping: Shipment tracking code
    Shipping->>Orders: SetTrackingIdAsync(orderId, code)
    Orders->>DB: Persist tracking ID and increment order version
```

## Integration-test boundary

`OrderingE2ETests` exercises the real ASP.NET Core HTTP pipeline and D's ordering/payment persistence, but
replaces module collaborators with test fakes. This verifies HTTP behavior, idempotency, callback retries,
and stock-release orchestration; it does not prove a full real-module checkout.

The Seller Orders/variant work in PR #7 and Cart/Promotion work in PR #8 are not on this branch's `main`
baseline yet. Run the full real-module checkout and voucher-preview flow after those contracts and service
registrations are merged and aligned. In particular, Cart must carry a selected `VariantId` and snapshot label
through to Ordering before the order's optional variant snapshot fields can be populated end to end.
