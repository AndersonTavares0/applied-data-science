-- Delivered orders and late orders for each seller, destination state and purchase
-- quarter. This is the table Project 04 needs to ask whether lateness travels with
-- the route or with the calendar.
--
-- `mart_late_delivery_by_lane` answers "which lane is late" but pools every month
-- and every seller. Two things hide inside that pool:
--
--   * Sellers differ. A lane can look bad only because the sellers who use it are
--     bad. Keeping `seller_id` in the grain lets a seller be compared with
--     itself across destinations.
--   * Time. Lateness was not constant over the 25 months. Keeping the purchase
--     quarter lets the same lane be compared with itself across periods.
--
-- Grain is (seller_id, customer_state, purchase_quarter). Only orders whose items
-- all came from ONE seller are kept, because an order split across sellers has no
-- single seller to hold responsible; that is 1,278 multi-seller orders overall.
-- This is stricter than the lane mart, which excludes only the 509 delivered orders
-- whose sellers span more than one state. `route_key` is that grain spelled as one
-- string, so the grain can be tested as unique without an extra package.
--
-- The quarter comes from the purchase date, not the delivery date: it is the date
-- the promise was made, which is when the order entered that period's conditions.

with single_seller_orders as (

    select
        order_id,
        min(seller_id) as seller_id

    from {{ ref('stg_order_items') }}
    group by order_id
    having count(distinct seller_id) = 1

),

orders as (

    select
        s.seller_id,
        sel.state                                    as seller_state,
        o.customer_state,
        date_trunc('quarter', o.purchased_at)::date  as purchase_quarter,
        o.is_late

    from {{ ref('fct_orders') }} o
    join single_seller_orders s   on s.order_id = o.order_id
    join {{ ref('stg_sellers') }} sel on sel.seller_id = s.seller_id

    where o.delivered_to_customer_at is not null
      and o.is_late is not null

)

select
    seller_id || '|' || customer_state || '|' || purchase_quarter::text as route_key,
    seller_id,
    seller_state,
    customer_state,
    purchase_quarter,
    count(*)                              as delivered_orders,
    count(*) filter (where is_late)       as late_orders

from orders
group by seller_id, seller_state, customer_state, purchase_quarter
