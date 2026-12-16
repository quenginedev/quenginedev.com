<template>
  <div class="rental-page rental-how">
    <header class="rental-how__hero">
      <h1 class="rental-how__title">Your rent waits at the gate until the keys are in your hand.</h1>
      <p class="rental-page__lede">
        When you rent through us, you never pay the landlord directly. You pay into escrow. We hold the money until
        you have visited, seen that the place is what you paid for, and taken the keys. Then, and only then, the
        landlord is paid.
      </p>

      <figure class="rental-gateline" aria-labelledby="gateline-cap">
        <ol class="rental-gateline__track">
          <li class="rental-gateline__node">
            <span class="rental-gateline__icon"><Icon name="mdi:account-outline" size="26" /></span>
            <span>You pay</span>
          </li>
          <li class="rental-gateline__node is-held">
            <span class="rental-gateline__icon"><Icon name="mdi:safe-square-outline" size="26" /></span>
            <span>Escrow holds it</span>
          </li>
          <li class="rental-gateline__node is-gate">
            <span class="rental-gateline__icon"><Icon name="mdi:key-chain-variant" size="26" /></span>
            <span>Visit, check, keys</span>
          </li>
          <li class="rental-gateline__node">
            <span class="rental-gateline__icon"><Icon name="mdi:home-account" size="26" /></span>
            <span>Landlord is paid</span>
          </li>
        </ol>
        <figcaption id="gateline-cap" class="q-visually-hidden">
          Money moves from you to escrow, waits at the handover gate, and reaches the landlord only after you confirm
          the visit and the keys.
        </figcaption>
      </figure>
    </header>

    <section class="rental-how__block" aria-labelledby="renters-title">
      <h2 id="renters-title" class="rental-section__title">Renting, step by step</h2>
      <ol class="rental-how__steps">
        <li>
          <h3>Verify once</h3>
          <p>Add your Ghana Card, a photo of it, and a selfie. Landlords see that you are verified, your name, occupation and income range. They never see your card number.</p>
        </li>
        <li>
          <h3>Apply</h3>
          <p>Choose a move in date and how long you want to stay, and write a short note. Applying is free and you can withdraw any time before you pay.</p>
        </li>
        <li>
          <h3>Get approved</h3>
          <p>The landlord approves or declines. You pay nothing until they approve.</p>
        </li>
        <li>
          <h3>Pay into escrow</h3>
          <p>Pay by mobile money, card or bank transfer. The money sits in escrow, not with the landlord, and the place is held for you.</p>
        </li>
        <li>
          <h3>Visit and take the keys</h3>
          <p>Book a handover time. Walk through the place. When it matches the listing and the keys are in your hand, confirm in the app. That is when the landlord is paid.</p>
        </li>
      </ol>
    </section>

    <section class="rental-how__block rental-how__cols" aria-labelledby="wrong-title">
      <div>
        <h2 id="wrong-title" class="rental-section__title">If something is wrong</h2>
        <p class="rental-page__lede">Do not confirm. Report it instead, from the same screen.</p>
      </div>
      <ul class="rental-how__cases">
        <li>
          <h3>The place does not match the listing</h3>
          <p>Missing rooms, broken fittings, no water or power. Report it and the money stays in escrow while we talk to you both.</p>
        </li>
        <li>
          <h3>The landlord does not show up</h3>
          <p>Move the visit, or report it. The landlord cannot reach your money without you.</p>
        </li>
        <li>
          <h3>You did not get the keys</h3>
          <p>Nothing is released until you say you have them.</p>
        </li>
        <li>
          <h3>The handover cannot go ahead</h3>
          <p>You get a full refund to the account you paid from.</p>
        </li>
      </ul>
    </section>

    <section class="rental-how__block rental-how__cols" aria-labelledby="landlords-title">
      <div>
        <h2 id="landlords-title" class="rental-section__title">For landlords</h2>
        <p class="rental-page__lede">Verified renters, money that is already paid, and payouts the day you hand over.</p>
      </div>
      <ul class="rental-how__cases">
        <li>
          <h3>Verify and add a payout account</h3>
          <p>Your Ghana Card, a document that shows you can let the property, and a mobile money or bank account in your own name.</p>
        </li>
        <li>
          <h3>List, approve, hand over</h3>
          <p>Add properties with a pin on the map, approve the renters you want, and meet them at the handover.</p>
        </li>
        <li>
          <h3>Get paid</h3>
          <p>The rent is released as soon as the renter confirms the keys. Track every payment, and every repair request, from your dashboard.</p>
        </li>
      </ul>
    </section>

    <section class="rental-how__block" aria-labelledby="faq-title">
      <h2 id="faq-title" class="rental-section__title">Questions</h2>
      <div class="rental-faq">
        <details>
          <summary>Why escrow?</summary>
          <p>Paying a year of rent to someone before you have the keys is a big risk. Escrow moves that risk off you, and the landlord still knows the money is real before they hand over.</p>
        </details>
        <details>
          <summary>What does a landlord see about me?</summary>
          <p>Your name, that your identity is verified, your occupation, your income range and your note. Not your Ghana Card number, date of birth or documents.</p>
        </details>
        <details>
          <summary>Can I change my mind?</summary>
          <p>Yes. Withdraw any time before you pay. After you pay, report a problem at the handover and we refund you if it cannot go ahead.</p>
        </details>
        <details>
          <summary>Who fixes things after I move in?</summary>
          <p>Send a repair request from My rentals. Your landlord sees it on their dashboard, books the repair, and marks it fixed, and you can follow each step.</p>
        </details>
        <details>
          <summary>Is this real?</summary>
          <p>No. This is a working demo with sample listings. No identity checks run and no money moves. Your demo data stays in your browser.</p>
        </details>
      </div>
    </section>

    <div class="rental-how__cta">
      <NuxtLink :to="rentalBase" class="rental-cta">Browse listings</NuxtLink>
      <ClientOnly>
        <button type="button" class="rental-btn" @click="openLandlord">See the landlord dashboard</button>
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import { rentalBase } from '~/data/rental'

definePageMeta({ layout: 'rental' })
useHead({
  title: 'How renting with escrow works (demo)',
  meta: [
    {
      name: 'description',
      content: 'Renters pay into escrow. Landlords are paid only after the renter has visited, checked the place and has the keys.',
    },
  ],
})

const { setRole } = useRentalApp()

function openLandlord() {
  setRole('landlord')
  navigateTo(`${rentalBase}/landlord`)
}
</script>
