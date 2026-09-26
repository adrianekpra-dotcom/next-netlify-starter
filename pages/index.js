import Head from 'next/head'
import Header from '@components/Header'
import Footer from '@components/Footer'
import SearchBuilder from '@components/SearchBuilder'
import DealTracker from '@components/DealTracker'

export default function Home() {
  return (
    <div className="container">
      <Head>
        <title>Copart Car Finder</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main>
        <Header title="Copart Car Finder" />
        <p className="description">Find cars on Copart and check the numbers before you bid.</p>
        <SearchBuilder />
        <DealTracker />
      </main>

      <Footer />
    </div>
  )
}
